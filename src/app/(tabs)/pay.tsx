import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Card, Chip, Input, ListRow, Loading, Note, Screen, T } from '@/components/ui';
import { getBeneficiaries } from '@/lib/api';
import { initials, isSwift, maskTail, object } from '@/lib/finance';
import { useAsync } from '@/lib/use-async';

const KIND: Record<string, string> = { bank: 'Bank', mobile_money: 'Mobile money', wallet: 'Wallet', upi: 'UPI', crypto: 'Stablecoin' };
const FILTERS = ['All', 'Nigeria', 'Ghana', 'International'] as const;

export default function Pay() {
  const q = useAsync(getBeneficiaries);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');

  const list = useMemo(() => (q.data ?? []).filter(b => {
    const c = (b.country ?? '').toLowerCase();
    const local = c === 'ng' || c === 'nigeria' || b.currency === 'NGN' ? 'Nigeria' : c === 'gh' || c === 'ghana' || b.currency === 'GHS' ? 'Ghana' : 'International';
    if (filter !== 'All' && local !== filter) return false;
    const s = search.trim().toLowerCase();
    return !s || b.name.toLowerCase().includes(s) || String(object(b.details)['bank_name'] ?? '').toLowerCase().includes(s);
  }), [q.data, search, filter]);

  return (
    <Screen onRefresh={q.reload} refreshing={q.loading && !!q.data}>
      <T v="title">Pay</T>
      <Input label="Search" placeholder="Name or bank" value={search} onChangeText={setSearch} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {FILTERS.map(f => <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
      </View>
      {q.error ? <Note tone="error" icon="alert-circle">{q.error}</Note> : null}
      {!q.data && q.loading ? <Loading /> : null}
      {q.data ? (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {list.length === 0 ? <View style={{ paddingVertical: 16 }}><T v="label">No beneficiaries yet. Add one on the web app for now; adding in the app comes next.</T></View> : null}
          {list.map(b => {
            const det = object(b.details);
            const bank = String(det['bank_name'] ?? det['network'] ?? KIND[b.kind] ?? b.kind);
            const acct = det['account_number'] ?? det['iban'] ?? det['phone'] ?? det['address'];
            return (
              <ListRow key={b.id} avatar={initials(b.name)} title={b.name}
                subtitle={`${bank} · ${isSwift(b) ? 'USD SWIFT' : b.currency}${acct ? ` · ${maskTail(acct)}` : ''}`}
                right="Pay" onPress={() => router.push({ pathname: '/send/[id]', params: { id: b.id } })} />
            );
          })}
        </Card>
      ) : null}
    </Screen>
  );
}
