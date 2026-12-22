import { useEffect, useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button, Card, Chip, Icon, KV, Loading, Note, Screen, T } from '@/components/ui';
import { executeConversion, getBalances, quoteConversion, type Balance } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { money, number } from '@/lib/finance';
import { colors, fonts } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

type Quote = Awaited<ReturnType<typeof quoteConversion>>;

export default function Convert() {
  const { confirm } = useAuth();
  const q = useAsync(getBalances);
  const accounts = useMemo(() => (q.data ?? []).filter(a => a.type === 'fiat' || a.type === 'stablecoin'), [q.data]);
  const [fromId, setFromId] = useState<string>();
  const [toId, setToId] = useState<string>();
  const [amountText, setAmountText] = useState('');
  const [quote, setQuote] = useState<Quote>();
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'error' | 'muted'; text: string }>();

  const from = accounts.find(a => a.accountId === fromId) ?? accounts[0];
  const to = accounts.find(a => a.accountId === toId) ?? accounts.find(a => a.accountId !== from?.accountId);
  const amount = Number(amountText.replace(/,/g, '')) || 0;

  const pickFrom = (id: string) => { setFromId(id); setQuote(undefined); };
  const pickTo = (id: string) => { setToId(id); setQuote(undefined); };
  const changeAmount = (t: string) => { setAmountText(t); setQuote(undefined); };
  useEffect(() => {
    if (!quote) return;
    const tick = () => setSeconds(Math.max(0, Math.ceil((new Date(quote.expiresAt).getTime() - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [quote]);

  async function getQuote() {
    if (!from || !to) return;
    setBusy(true); setMsg(undefined);
    try { setQuote(await quoteConversion(from.accountId, to.accountId, amount)); }
    catch (e) { setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Could not get a rate' }); }
    finally { setBusy(false); }
  }

  async function execute() {
    if (!quote) return;
    if (!(await confirm(`Convert ${money(quote.fromAmount, quote.from)}`))) return;
    setBusy(true); setMsg(undefined);
    try {
      await executeConversion(quote.id);
      setMsg({ tone: 'muted', text: `Done. ${money(quote.toAmount, quote.to)} added to your ${quote.to} account.` });
      setQuote(undefined); setAmountText(''); void q.reload();
    } catch (e) {
      setMsg({ tone: 'error', text: e instanceof Error ? e.message : 'Conversion failed' });
    } finally { setBusy(false); }
  }

  const live = quote && seconds > 0;
  const footer = live
    ? <Button label="Convert now" onPress={execute} loading={busy} />
    : <Button label={quote ? 'Rate expired · get a new one' : 'Get rate'} variant={quote ? 'ink' : 'primary'} onPress={getQuote} loading={busy} disabled={!from || !to || amount <= 0 || amount > (from?.balance ?? 0)} />;

  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data} footer={accounts.length >= 2 ? footer : undefined}>
      <T v="title">Convert</T>
      {!q.data && q.loading ? <Loading /> : null}
      {q.data && accounts.length < 2 ? <Note icon="info">You need at least two currency accounts to convert. Open another account on the web app for now.</Note> : null}
      {from && to ? <>
        <Card>
          <Side label="From" account={from} accounts={accounts} onPick={pickFrom} exclude={to.accountId}>
            <TextInput value={amountText} onChangeText={changeAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={colors.inkSoft}
              style={{ fontFamily: fonts.monoMedium, fontSize: 30, color: colors.ink, padding: 0, flex: 1 }} accessibilityLabel="Amount to convert" />
          </Side>
          <T v="small">Available {money(from.balance, from.currency)}</T>
          <View style={{ alignItems: 'center' }}>
            <Pressable onPress={() => { pickFrom(to.accountId); pickTo(from.accountId); }} accessibilityLabel="Swap currencies"
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="refresh-cw" size={18} color={colors.onInk} />
            </Pressable>
          </View>
          <Side label="To" account={to} accounts={accounts} onPick={pickTo} exclude={from.accountId}>
            <T v="amountLg" style={{ fontSize: 30, flex: 1 }}>{quote ? number(quote.toAmount, 2) : '—'}</T>
          </Side>
        </Card>
        {quote ? (
          <Card>
            <KV k="Rate" v={`1 ${quote.from} = ${number(quote.rate)} ${quote.to}`} />
            <KV k="Fee" v={quote.fee > 0 ? money(quote.fee, quote.from) : 'None'} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="clock" size={16} color={live ? colors.cta : colors.inkSoft} />
              <T v="label" style={{ color: live ? colors.cta : colors.inkSoft }}>{live ? `Rate held for 0:${String(seconds).padStart(2, '0')}` : 'Rate expired'}</T>
            </View>
          </Card>
        ) : null}
      </> : null}
      {msg ? <Note tone={msg.tone} icon={msg.tone === 'error' ? 'alert-circle' : 'check-circle'}>{msg.text}</Note> : null}
    </Screen>
  );
}

function Side({ label, account, accounts, onPick, exclude, children }: {
  label: string; account: Balance; accounts: Balance[]; onPick: (id: string) => void; exclude: string; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <T v="label">{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {children}
        <Pressable onPress={() => setOpen(o => !o)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.muted, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 }}>
          <T style={{ fontFamily: fonts.semibold }}>{account.currency}</T>
          <Icon name="chevron-down" size={16} />
        </Pressable>
      </View>
      {open ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {accounts.filter(a => a.accountId !== exclude).map(a => (
            <Chip key={a.accountId} label={`${a.currency}${a.network ? ` · ${a.network}` : ''}`} active={a.accountId === account.accountId} onPress={() => { onPick(a.accountId); setOpen(false); }} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
