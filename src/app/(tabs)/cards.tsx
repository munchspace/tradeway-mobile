import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, KV, Loading, Note, Screen, T } from '@/components/ui';
import { getCards, setCardStatus } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { money } from '@/lib/finance';
import { colors, fonts } from '@/lib/theme';
import { useAsync } from '@/lib/use-async';

export default function Cards() {
  const { confirm } = useAuth();
  const q = useAsync(getCards);
  const [kind, setKind] = useState<'virtual' | 'physical'>('virtual');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const card = (q.data ?? []).find(c => c.kind === kind);
  const frozen = card?.status === 'frozen';

  async function toggleFreeze() {
    if (!card) return;
    if (!frozen && !(await confirm('Freeze this card'))) return;
    if (frozen && !(await confirm('Unfreeze this card'))) return;
    setBusy(true); setError(undefined);
    try { await setCardStatus(card.id, frozen ? 'unfreeze' : 'freeze'); await q.reload(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update the card'); }
    finally { setBusy(false); }
  }

  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}>
      <T v="title">Cards</T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="Virtual" active={kind === 'virtual'} onPress={() => setKind('virtual')} />
        <Chip label="Physical" active={kind === 'physical'} onPress={() => setKind('physical')} />
      </View>
      {!q.data && q.loading ? <Loading /> : null}
      {q.data && !card ? <Note icon="credit-card">No {kind} card yet. Ordering cards in the app comes next; use the web app for now.</Note> : null}
      {card ? <>
        <View style={{ height: 212, borderRadius: 20, backgroundColor: colors.ink, overflow: 'hidden', padding: 22, justifyContent: 'space-between', opacity: frozen ? 0.6 : 1 }}>
          <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: colors.cta, right: -60, top: -70, opacity: 0.9 }} />
          <View>
            <T style={{ color: colors.onInk, fontFamily: fonts.bold, fontSize: 18 }}>Tradeway</T>
            <T v="small" style={{ color: colors.onInk, opacity: 0.7 }}>{card.kind === 'virtual' ? 'Virtual' : 'Physical'} · {card.currency}{frozen ? ' · Frozen' : ''}</T>
          </View>
          <View style={{ gap: 10 }}>
            <T v="amount" style={{ color: colors.onInk, fontSize: 18 }}>•••• •••• •••• {card.last4}</T>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="small" style={{ color: colors.onInk, fontFamily: fonts.medium }}>{card.holder_name.toUpperCase()}</T>
              <T v="amount" style={{ color: colors.onInk, fontSize: 12 }}>{String(card.exp_month).padStart(2, '0')}/{String(card.exp_year).slice(-2)}</T>
            </View>
          </View>
        </View>
        <Card>
          <KV k="Status" v={card.status} mono={false} color={frozen ? colors.cta : colors.positive} />
          <KV k="Daily limit" v={money(Number(card.daily_limit), card.currency)} />
        </Card>
        <Button label={frozen ? 'Unfreeze card' : 'Freeze card'} variant="secondary" icon={frozen ? 'unlock' : 'lock'} onPress={toggleFreeze} loading={busy} />
        {error ? <Note tone="error" icon="alert-circle">{error}</Note> : null}
      </> : null}
    </Screen>
  );
}
