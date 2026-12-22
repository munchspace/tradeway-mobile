import Constants from 'expo-constants';
import { Linking, Pressable, Switch, View } from 'react-native';

import { Avatar, Card, Divider, Icon, Loading, Screen, T, type IconName } from '@/components/ui';
import { getProfile } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { initials } from '@/lib/finance';
import { colors, fonts } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

const WEB = 'https://tradeway-accounts.lovable.app';

export default function More() {
  const { session, biometricsEnabled, setBiometrics, signOut } = useAuth();
  const q = useAsync(() => getProfile(session?.user.id ?? ''), [session?.user.id]);
  const p = q.data;

  return (
    <Screen>
      <T v="title">Profile</T>
      {!p ? <Loading /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar text={initials(p.full_name ?? p.email ?? '')} size={56} dark />
          <View style={{ gap: 3, flex: 1 }}>
            <T v="h3">{p.full_name ?? p.email}</T>
            <T v="small" style={{ color: p.kyc_tier > 0 ? colors.positive : colors.cta, fontFamily: fonts.medium }}>
              {p.kyc_tier > 0 ? `Verified · Tier ${p.kyc_tier}` : 'Not verified yet'} · {p.account_type === 'business' ? 'Business' : 'Individual'}
            </T>
          </View>
        </View>
      )}

      <T v="small" style={{ fontFamily: fonts.semibold }}>SECURITY</T>
      <Card style={{ paddingVertical: 4, gap: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
          <Icon name="smartphone" size={20} />
          <T style={{ flex: 1, fontFamily: fonts.medium }}>Face ID to unlock</T>
          <Switch value={biometricsEnabled} onValueChange={on => void setBiometrics(on)} trackColor={{ true: colors.ink, false: colors.muted }} />
        </View>
        <Divider />
        <Row icon="shield" label="Payments always ask for Face ID or your passcode" />
      </Card>

      <T v="small" style={{ fontFamily: fonts.semibold }}>ACCOUNT</T>
      <Card style={{ paddingVertical: 4, gap: 0 }}>
        <Row icon="globe" label="Open the web app" onPress={() => void Linking.openURL(WEB)} />
        <Divider />
        <Row icon="file-text" label="Statements and documents" onPress={() => void Linking.openURL(`${WEB}/transactions`)} />
        <Divider />
        <Row icon="log-out" label="Sign out" danger onPress={() => void signOut()} />
      </Card>
      <T v="small" style={{ textAlign: 'center' }}>Tradeway {Constants.expoConfig?.version ?? ''} · test build</T>
    </Screen>
  );
}

function Row({ icon, label, onPress, danger }: { icon: IconName; label: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={20} color={danger ? colors.cta : colors.ink} />
      <T style={{ flex: 1, fontFamily: fonts.medium, color: danger ? colors.cta : colors.ink }}>{label}</T>
      {onPress && !danger ? <Icon name="chevron-right" size={18} color={colors.inkSoft} /> : null}
    </Pressable>
  );
}
