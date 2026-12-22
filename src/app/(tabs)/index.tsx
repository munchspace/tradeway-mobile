import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { Card, Icon, ListRow, Loading, Note, Screen, T, type IconName } from '@/components/ui';
import { getActivity, getBalances, getProfile, getUsdRates } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { initials, money, relativeDay } from '@/lib/finance';
import { colors, fonts } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

const LABEL: Record<string, string> = { deposit: 'Deposit', conversion: 'Conversion', payout: 'Payout', card_spend: 'Card', fee: 'Fee', reversal: 'Reversal' };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const { session } = useAuth();
  const uid = session?.user.id ?? '';
  const q = useAsync(async () => {
    const [profile, balances, rates, activity] = await Promise.all([getProfile(uid), getBalances(), getUsdRates(), getActivity(8)]);
    const totalUsd = balances.reduce((sum, b) => sum + (rates[b.currency] ? b.balance / rates[b.currency] : 0), 0);
    return { profile, balances, totalUsd, activity };
  }, [uid]);

  const d = q.data;
  const first = d?.profile.full_name?.split(' ')[0] ?? '';

  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!d}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ gap: 2 }}>
          <T v="label" style={{ fontFamily: fonts.regular, fontSize: 14 }}>{greeting()}</T>
          <T v="h2" style={{ fontSize: 22 }}>{first || 'Welcome'}</T>
        </View>
      </View>

      {q.error ? <Note tone="error" icon="alert-circle">{q.error}</Note> : null}
      {!d && q.loading ? <Loading /> : null}

      {d ? <>
        {d.profile.kyc_tier === 0 ? (
          <Note tone="cta" icon="shield">Verify your identity to send money. In-app verification is coming in the next build; for now finish it on the web app.</Note>
        ) : null}

        <View style={{ backgroundColor: colors.ink, borderRadius: 22, padding: 22, gap: 6 }}>
          <T v="label" style={{ color: colors.onInk }}>Total balance · USD</T>
          <T v="amountLg" style={{ color: colors.onInk, fontSize: 34 }}>{money(d.totalUsd, 'USD')}</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, paddingTop: 10 }}>
            {d.balances.length === 0 ? <T v="small" style={{ color: colors.onInk, opacity: 0.7 }}>No accounts yet</T> : null}
            {d.balances.map(b => (
              <View key={b.accountId} style={{ gap: 2 }}>
                <T v="small" style={{ color: colors.onInk, opacity: 0.6, fontFamily: fonts.medium }}>{b.currency}{b.network ? ` · ${b.network}` : ''}</T>
                <T v="amount" style={{ color: colors.onInk, fontSize: 14 }}>{money(b.balance, b.currency)}</T>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Quick label="Send" icon="arrow-up-right" primary onPress={() => router.push('/pay')} />
          <Quick label="Convert" icon="repeat" onPress={() => router.push('/convert')} />
          <Quick label="Cards" icon="credit-card" onPress={() => router.push('/cards')} />
          <Quick label="Profile" icon="user" onPress={() => router.push('/more')} />
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T v="h3">Recent activity</T>
        </View>
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {d.activity.length === 0 ? <View style={{ paddingVertical: 16 }}><T v="label">No transactions yet.</T></View> : null}
          {d.activity.map(j => (
            <ListRow key={j.id}
              avatar={j.type === 'payout' ? initials((j.description ?? '').replace(/^Payout to /, '')) : (LABEL[j.type] ?? j.type).slice(0, 2).toUpperCase()}
              title={j.description ?? LABEL[j.type] ?? j.type}
              subtitle={`${LABEL[j.type] ?? j.type}${j.currency ? ` · ${j.currency}` : ''} · ${relativeDay(j.created_at)}${j.status !== 'posted' ? ` · ${j.status}` : ''}`}
              right={j.amount != null && j.currency ? `${j.amount > 0 ? '+' : '−'}${money(Math.abs(j.amount), j.currency)}` : undefined}
              onPress={j.payoutId ? () => router.push({ pathname: '/receipt/[id]', params: { id: j.payoutId! } }) : undefined}
            />
          ))}
        </Card>
      </> : null}
    </Screen>
  );
}

function Quick({ label, icon, primary, onPress }: { label: string; icon: IconName; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center', gap: 8 }} accessibilityRole="button" accessibilityLabel={label}>
      <View style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center',
        backgroundColor: primary ? colors.cta : colors.surface, borderWidth: primary ? 0 : 1, borderColor: colors.border }}>
        <Icon name={icon} color={primary ? colors.onInk : colors.ink} />
      </View>
      <T v="label" style={{ color: colors.ink }}>{label}</T>
    </Pressable>
  );
}
