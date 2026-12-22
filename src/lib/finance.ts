/** Money helpers. Kept in step with tradeway-global-accounts/src/lib/finance.ts. */
export const FLAGS: Record<string, string> = {
  USD: '🇺🇸', GBP: '🇬🇧', EUR: '🇪🇺', NGN: '🇳🇬', GHS: '🇬🇭', KES: '🇰🇪', ZAR: '🇿🇦', XOF: '🇸🇳', XAF: '🇨🇲',
  CNY: '🇨🇳', HKD: '🇭🇰', INR: '🇮🇳', AED: '🇦🇪', USDC: '◈', USDT: '₮',
};
const ZERO_DP = ['XOF', 'XAF', 'UGX', 'VND'];

export function money(value: number, currency = 'USD') {
  const dp = ZERO_DP.includes(currency) ? 0 : 2;
  const n = Number.isFinite(value) ? value : 0;
  if (currency === 'USDC' || currency === 'USDT') {
    return `${new Intl.NumberFormat('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n)} ${currency}`;
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n);
}

export const number = (v: number, digits = 4) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(v);

export function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export type BeneficiaryLike = { kind: string; currency: string; details: unknown };
export const isSwift = (b?: BeneficiaryLike | null) => !!b && b.kind === 'bank' && b.currency === 'USD' && object(b.details)['method'] === 'swift';

/** Fee preview. The server (create_payout) is the source of truth and is shown again on the receipt. */
export function payoutFee(amount: number, b: BeneficiaryLike, charges: 'SHA' | 'OUR' = 'SHA') {
  if (isSwift(b)) return charges === 'OUR' ? 35 : 15;
  const pct = b.kind === 'mobile_money' ? 0.01 : b.kind === 'crypto' ? 0.002 : 0.005;
  return Math.round(amount * pct * 100) / 100;
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || '··';
}

export function relativeDay(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function maskTail(value: unknown, n = 4) {
  const s = String(value ?? '');
  return s.length > n ? `••${s.slice(-n)}` : s;
}
