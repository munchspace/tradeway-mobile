import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { Button, Header, Input, Note, Screen, T } from '@/components/ui';
import { supabase } from '@/lib/supabase';

export default function SignIn() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const signup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);

  async function submit() {
    setBusy(true); setError(undefined);
    try {
      if (signup) {
        const { data, error: e } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() } } });
        if (e) throw e;
        if (!data.session) setSent(true); // email confirmation required
      } else {
        const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (e) throw e;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  }

  const valid = email.includes('@') && password.length >= 8 && (!signup || name.trim().length > 1);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen footer={<Button label={signup ? 'Create account' : 'Sign in'} onPress={submit} loading={busy} disabled={!valid || sent} />}>
        <Header title={signup ? 'Create your account' : 'Welcome back'} />
        {signup ? <T v="label">You’ll verify your identity next. It takes about 5 minutes.</T> : null}
        {signup ? <Input label="Full legal name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" /> : null}
        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
        <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete={signup ? 'new-password' : 'current-password'} textContentType={signup ? 'newPassword' : 'password'} />
        {signup ? <T v="small">At least 8 characters.</T> : null}
        {error ? <Note tone="error" icon="alert-circle">{error}</Note> : null}
        {sent ? <Note icon="mail">Check {email.trim()} for a confirmation link, then come back and sign in.</Note> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}
