import { router, useLocalSearchParams } from 'expo-router';
import { Share, View } from 'react-native';

import { Button, Card, Header, Icon, KV, Loading, Note, Screen, T } from '@/components/ui';
import { getPayout } from '@/lib/api';
import { isSwift, maskTail, money, number, object } from '@/lib/finance';
import { colors } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

const STATUS: Record<string, { label: string; color: string; icon: 'check' | 'clock' | 'x' }> = {
  paid: { label: 'Payment sent', color: colors.positive, icon: 'check' },
  processing: { label: 'Processing', color: colors.cta, icon: 'clock' },
  compliance: { label: 'In compliance review', color: colors.cta, icon: 'clock' },
  initiated: { label: 'Payment submitted', color: colors.cta, icon: 'clock' },
  failed: { label: 'Payment failed', color: colors.danger, icon: 'x' },
};

export default function Receipt() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const q = useAsync(() => getPayout(id), [id]);
  const p = q.data;
  const done = () => (fresh ? router.dismissTo('/') : router.back());

  if (!p) return <Screen><Header title="Receipt" />{q.error ? <Note tone="error" icon="alert-circle">{q.error}</Note> : <Loading />}</Screen>;

  const ben = Array.isArray(p.beneficiary) ? p.beneficiary[0] : p.beneficiary;
  const det = object(ben?.details);
  const st = STATUS[p.status] ?? { label: p.status, color: colors.inkSoft, icon: 'clock' as const };
  const wire = ben ? isSwift(ben) : false;

  const lines: [string, string, boolean?][] = [
    ['Method', wire ? 'SWIFT wire · USD' : `${ben?.kind === 'mobile_money' ? 'Mobile money' : 'Bank payout'} · ${p.dest_currency}`, false],
    ['Beneficiary bank', String(det['bank_name'] ?? det['network'] ?? '—'), false],
    ['Account', maskTail(det['account_number'] ?? det['phone'] ?? '—')],
    ['Amount sent', money(Number(p.source_amount), p.source_currency)],
    ['Fee', `${money(Number(p.fee), p.source_currency)}${p.charges ? ` · ${p.charges}` : ''}`],
    ...(p.source_currency !== p.dest_currency ? [['Rate', `1 ${p.source_currency} = ${number(Number(p.rate))} ${p.dest_currency}`] as [string, string]] : []),
    ['They receive', money(Number(p.dest_amount), p.dest_currency)],
    ['Purpose', p.purpose ?? '—', false],
    ['Reference', p.reference],
    ['Date', new Date(p.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })],
  ];

  async function share() {
    const text = [`Tradeway receipt · ${p!.reference}`, `${st.label}: ${money(Number(p!.source_amount), p!.source_currency)} to ${ben?.name ?? ''}`, ...lines.map(([k, v]) => `${k}: ${v}`)].join('\n');
    await Share.share({ message: text });
  }

  return (
    <Screen onRefresh={q.reload} refreshing={q.loading} footer={<>
      <Button label="Share receipt" variant="ink" icon="share" onPress={share} />
      <Button label="Done" variant="secondary" onPress={done} />
    </>}>
      <Header title="Receipt" back={!fresh} />
      <View style={{ alignItems: 'center', gap: 8, paddingTop: 4 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: st.color, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={st.icon} size={30} color={colors.onInk} />
        </View>
        <T v="label" style={{ fontSize: 15 }}>{st.label}</T>
        <T v="amountLg">{money(Number(p.source_amount), p.source_currency)}</T>
        <T v="label">to {ben?.name ?? 'beneficiary'}</T>
      </View>
      <Card>{lines.map(([k, v, mono]) => <KV key={k} k={k} v={v} mono={mono !== false} />)}<KV k="Status" v={p.status} mono={false} color={st.color} /></Card>
      {p.failure_reason ? <Note tone="error" icon="alert-circle">{p.failure_reason}</Note> : null}
      {wire ? <Note icon="file-text">The SWIFT telex (MT103) for this wire is on the web app. It comes to the phone in the next build.</Note> : null}
    </Screen>
  );
}
