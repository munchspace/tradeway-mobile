# Tradeway mobile

The Tradeway customer app for iOS and Android, built with Expo (React Native, TypeScript, Expo Router).

- **Backend:** the same Lovable Cloud (Supabase) project as the web app, [munchspace/tradeway-global-accounts](https://github.com/munchspace/tradeway-global-accounts). The app only calls the existing ledger RPCs and reads tables under row-level security. It holds no business logic that moves money.
- **Designs:** Figma "Tradeway Mobile App", screens 01–27.
- **Staff tools** (treasury, dealing, compliance, operations) stay on the web app. They are not in this app.

## What's in this build (v0.1)

| Area | Status |
|---|---|
| Sign in / create account | ✅ email + password; session kept in the Keychain or Keystore |
| Face ID / fingerprint | ✅ unlocks the app (re-locks after 1 min in the background); every payment, conversion and card freeze asks for it |
| Home | ✅ total in USD, balance per currency, recent activity |
| Pay | ✅ beneficiary list with search and country filter, send in the account's currency, SWIFT SHA/OUR, fee preview |
| Receipt | ✅ after every payout; share as text |
| Convert | ✅ live quote with a hold timer, then execute |
| Cards | ✅ view and freeze or unfreeze (no card number or CVV is ever fetched) |
| Profile | ✅ verification status, Face ID toggle, sign out |

Next: in-app KYC/KYB with Smile ID (screens 07–16, 08G–14G), add beneficiary, invoice upload for payments over $10,000, telex view, notifications, business accounts and approvals (after Lovable ships `docs/specs/business-accounts-kyb.md` in the web repo).

## Run it

```bash
npm install
npx expo start        # scan the QR code with Expo Go on your phone
```

`.env` holds the public Supabase URL and publishable key, the same ones the web app ships. No secrets go in this repo.

## Checks

```bash
npm run typecheck
npm run lint
npx expo export --platform ios --platform android   # confirms both bundles build
```

## Test builds (no Mac needed)

Builds run on Expo's cloud (EAS). You need an Expo account plus Apple Developer and Google Play Console organization accounts.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform all   # internal test build
npx eas-cli@latest submit --platform ios                    # to TestFlight
```

Bundle ID / package: `io.munchspace.tradeway`. Change it before the first store build if the licensed entity needs a different one.

## Rules

- Never fetch `payouts.mid_rate`, `payouts.spread_bps`, `cards.pan` or `cards.cvv` in this app. Customers don't see spreads, and card secrets need a separate verified reveal.
- Money only moves through server RPCs (`create_payout`, `create_fx_quote`, `execute_conversion`, `set_card_status`). The app never calculates a balance it relies on.
- Keep `src/lib/database.types.ts` in step with the web repo's `src/integrations/supabase/types.ts`.
