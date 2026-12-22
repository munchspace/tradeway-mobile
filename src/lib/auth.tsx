import type { Session } from '@supabase/supabase-js';
import * as LocalAuthentication from 'expo-local-authentication';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { prefs } from './secure-storage';
import { supabase } from './supabase';

type AuthState = {
  ready: boolean;
  session: Session | null;
  locked: boolean;
  biometricsEnabled: boolean;
  unlock: () => Promise<boolean>;
  setBiometrics: (on: boolean) => Promise<boolean>;
  confirm: (reason: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState | null>(null);
const LOCK_AFTER_MS = 60_000; // re-lock after a minute in the background

async function biometricPrompt(reason: string) {
  if (Platform.OS === 'web') return true;
  const [hw, enrolled] = await Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]);
  if (!hw || !enrolled) return false;
  const res = await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Cancel', disableDeviceFallback: false });
  return res.success;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [biometricsEnabled, setEnabled] = useState(false);
  const [locked, setLocked] = useState(false);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [{ data }, pref] = await Promise.all([supabase.auth.getSession(), prefs.get('biometrics')]);
      if (!alive) return;
      const on = pref === 'on';
      setEnabled(on);
      setSession(data.session);
      setLocked(on && !!data.session);
      setReady(true);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') backgroundedAt.current = Date.now();
      if (state === 'active' && backgroundedAt.current && biometricsEnabled && session) {
        if (Date.now() - backgroundedAt.current > LOCK_AFTER_MS) setLocked(true);
        backgroundedAt.current = null;
      }
    });
    return () => sub.remove();
  }, [biometricsEnabled, session]);

  const unlock = useCallback(async () => {
    const okay = await biometricPrompt('Unlock Tradeway');
    if (okay) setLocked(false);
    return okay;
  }, []);

  const setBiometrics = useCallback(async (on: boolean) => {
    if (on && !(await biometricPrompt('Turn on Face ID for Tradeway'))) return false;
    await prefs.set('biometrics', on ? 'on' : 'off');
    setEnabled(on);
    return true;
  }, []);

  /**
   * Ask for Face ID / fingerprint (or the device passcode) before money moves.
   * A phone with no biometrics or passcode at all goes through; the transaction PIN
   * (next phase) closes that gap.
   */
  const confirm = useCallback(async (reason: string) => {
    if (Platform.OS === 'web') return true;
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) return true;
    const res = await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Cancel' });
    return res.success;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setLocked(false);
  }, []);

  return <Ctx.Provider value={{ ready, session, locked, biometricsEnabled, unlock, setBiometrics, confirm, signOut }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}
