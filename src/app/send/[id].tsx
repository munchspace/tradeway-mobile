import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { Avatar, Button, Card, Chip, Divider, Header, Input, KV, Loading, Note, Screen, T } from '@/components/ui';
import { createPayout, getBalances, getBeneficiary, getUsdRates } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { initials, isSwift, maskTail, money, object, payoutFee } from '@/lib/finance';
import { colors, fonts } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

export default function Send() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { confirm } = useAuth();
  const q = useAsync(async () => {
    const [b, balances, rates] = await Promise.all([getBeneficiary(id), getBalances(), getUsdRates()]);
    return { b, balances, rates };
  }, [id]);
  const [amountText, setAmountText] = useState('');
  const [purpose, setPurpose] = useState('Supplier payment');
  const [charges, setCharges] = useState<'SHA' | 'OUR'>('SHA');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const d = q.data;
  const source = useMemo(() => d?.balances.find(a => a.currency === d.b.currency && a.type === 'fiat') ?? d?.balances.find(a => a.currency === d?.b.currency), [d]);
  const amount = Number(amountText.replace(/,/g, '')) || 0;

  if (!d) return <Screen><Header title="Send money" />{q.error ? <Note tone="error" icon="alert-circle">{q.error}</Note> : <Loading />}</Screen>;

  const b = d.b;
  const det = object(b.details);
  const wire = isSwift(b);
  const fee = amount > 0 ? payoutFee(amount, b, charges) : 0;
  const total = amount + fee;
  const usd = d.rates[b.currency] ? amount / d.rates[b.currency] : 0;
  const needsInvoice = usd > 10000;
  const enough = !!source && source.balance >= total;

  async function send() {
    if (!source) return;
    setError(undefined);
    if (!(await confirm(`Send ${money(amount, b.currency)} to ${b.name}`))) return;
    setBusy(true);
    try {
      const payoutId = await createPayout({ beneficiaryId: b.id, sourceAccount: source.accountId, amount, purpose: purpose.trim() || undefined, charges: wire ? charges : undefined });
      router.replace({ pathname: '/receipt/[id]', params: { id: payoutId, fresh: '1' } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen footer={<Button label={`Send ${amount > 0 ? money(amount, b.currency) : ''}`.trim()} onPress={send} loading={busy} disabled={!amount || !enough || needsInvoice} />}>
        <Header title="Send money" />
        <Card>
          <T v="small" style={{ fontFamily: fonts.semibold }}>TO</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar text={initials(b.name)} />
            <View style={{ flex: 1, gap: 2 }}>
              <T style={{ fontFamily: fonts.medium, fontSize: 16 }}>{b.name}</T>
              <T v="small">{String(det['bank_name'] ?? det['network'] ?? b.kind)} · {wire ? 'USD SWIFT' : b.currency}{det['account_number'] || det['phone'] ? ` · ${maskTail(det['account_number'] ?? det['phone'])}` : ''}</T>
            </View>
          </View>
        </Card>

        <Card>
          <T v="label">You send</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <TextInput value={amountText} onChangeText={setAmountText} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={colors.inkSoft}
              style={{ fontFamily: fonts.monoMedium, fontSize: 30, color: colors.ink, flex: 1, padding: 0 }} accessibilityLabel="Amount" autoFocus />
            <T style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{b.currency}</T>
          </View>
          <T v="small">{source ? `Available ${money(source.balance, source.currency)}` : `You need a ${b.currency} account. Convert into ${b.currency} first.`}</T>
        </Card>

        {wire ? (
          <View style={{ gap: 8 }}>
            <T v="label">Wire charges</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="SHA · shared · $15" active={charges === 'SHA'} onPress={() => setCharges('SHA')} />
              <Chip label="OUR · you pay all · $35" active={charges === 'OUR'} onPress={() => setCharges('OUR')} />
            </View>
          </View>
        ) : null}

        <Input label="Purpose" value={purpose} onChangeText={setPurpose} />

        <Card>
          <KV k="Fee" v={money(fee, b.currency)} />
          <KV k="Total debited" v={money(total, b.currency)} />
          <Divider />
          <KV k="Arrives" v="Today · T+0" mono={false} color={colors.positive} />
        </Card>

        {needsInvoice ? <Note icon="file-text">Payments over $10,000 need an invoice. Invoice upload in the app is coming next; send this one from the web app for now.</Note> : null}
        {amount > 0 && source && !enough ? <Note tone="error" icon="alert-circle">Not enough balance for the amount plus fee.</Note> : null}
        {error ? <Note tone="error" icon="alert-circle">{error}</Note> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}
