import { supabase } from './supabase';

/**
 * Data access for the customer app. Every read is limited by row-level security to the
 * signed-in user's own rows. Columns are listed explicitly so that staff-only pricing
 * fields (mid_rate, spread_bps) and card secrets (pan, cvv) are never fetched.
 */
function ok<R extends { data: unknown; error: { message: string } | null }>(res: R): NonNullable<R['data']> {
  if (res.error) throw new Error(res.error.message);
  if (res.data == null) throw new Error('Not found');
  return res.data as NonNullable<R['data']>;
}

export async function getProfile(userId: string) {
  return ok(await supabase.from('profiles').select('id,full_name,email,country,account_type,kyc_tier,display_currency').eq('id', userId).single());
}

export async function getBalances() {
  const rows = ok(await supabase.from('account_balances').select('account_id,currency,balance,type,network,purpose').eq('purpose', 'customer'));
  return rows.filter(r => r.account_id && r.currency).map(r => ({
    accountId: r.account_id as string, currency: r.currency as string, balance: Number(r.balance ?? 0), type: r.type ?? 'fiat', network: r.network,
  }));
}

export async function getUsdRates() {
  const rows = ok(await supabase.from('fx_rates').select('currency,mid_vs_usd'));
  return Object.fromEntries(rows.map(r => [r.currency, Number(r.mid_vs_usd)])) as Record<string, number>;
}

/** Recent journals with the signed amount on the customer's own account (RLS returns only own entries). */
export async function getActivity(limit = 20) {
  const journals = ok(await supabase.from('journals').select('id,type,status,description,reference,created_at').order('created_at', { ascending: false }).limit(limit));
  const ids = journals.map(j => j.id);
  if (!ids.length) return [];
  const [entries, payouts] = await Promise.all([
    supabase.from('ledger_entries').select('journal_id,direction,amount,currency').in('journal_id', ids),
    supabase.from('payouts').select('id,journal_id').in('journal_id', ids),
  ]);
  if (entries.error) throw new Error(entries.error.message);
  return journals.map(j => {
    const own = (entries.data ?? []).filter(e => e.journal_id === j.id);
    const e = own.find(x => x.direction === 'debit') ?? own[0];
    const payoutId = payouts.data?.find(p => p.journal_id === j.id)?.id;
    return { ...j, amount: e ? Number(e.amount) * (e.direction === 'credit' ? 1 : -1) : null, currency: e?.currency ?? null, payoutId };
  });
}

export async function getBeneficiaries() {
  return ok(await supabase.from('beneficiaries').select('id,name,kind,currency,country,details,created_at').order('created_at', { ascending: false }));
}

export async function getBeneficiary(id: string) {
  return ok(await supabase.from('beneficiaries').select('id,name,kind,currency,country,details').eq('id', id).single());
}

/** Customer rate only. The spread stays on the server. */
export async function getRate(from: string, to: string) {
  if (from === to) return 1;
  const rows = ok(await supabase.rpc('fx_price', { _from: from, _to: to }));
  return Number(rows[0]?.rate ?? 0);
}

export async function createPayout(args: { beneficiaryId: string; sourceAccount: string; amount: number; purpose?: string; charges?: 'SHA' | 'OUR' }) {
  return ok(await supabase.rpc('create_payout', {
    _beneficiary_id: args.beneficiaryId, _source_account: args.sourceAccount, _amount: args.amount,
    _purpose: args.purpose, _charges: args.charges,
  }));
}

export async function getPayout(id: string) {
  return ok(await supabase.from('payouts')
    .select('id,reference,status,source_amount,source_currency,dest_amount,dest_currency,fee,rate,charges,purpose,failure_reason,created_at,updated_at,beneficiary:beneficiaries(name,kind,country,currency,details)')
    .eq('id', id).single());
}

export async function quoteConversion(fromAccount: string, toAccount: string, amount: number) {
  const q = ok(await supabase.rpc('create_fx_quote', { _from_account: fromAccount, _to_account: toAccount, _amount: amount }));
  return { id: q.id, rate: Number(q.rate), fromAmount: Number(q.from_amount), toAmount: Number(q.to_amount), fee: Number(q.fee), expiresAt: q.expires_at, from: q.from_currency, to: q.to_currency };
}

export async function executeConversion(quoteId: string) {
  return ok(await supabase.rpc('execute_conversion', { _quote_id: quoteId }));
}

export async function getCards() {
  return ok(await supabase.from('cards').select('id,kind,last4,exp_month,exp_year,holder_name,status,currency,daily_limit').order('created_at'));
}

export async function setCardStatus(cardId: string, action: 'freeze' | 'unfreeze') {
  const res = await supabase.rpc('set_card_status', { _card_id: cardId, _action: action });
  if (res.error) throw new Error(res.error.message);
}

export type Balance = Awaited<ReturnType<typeof getBalances>>[number];
export type Beneficiary = Awaited<ReturnType<typeof getBeneficiaries>>[number];
export type Journal = Awaited<ReturnType<typeof getActivity>>[number];
