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

Builds run on Expo's cloud (EAS) and are started from GitHub Actions. Nobody needs Xcode or Android Studio.

**One-time setup**
1. Create an Expo account at expo.dev. Go to Account settings, then Access tokens, and create a token.
2. In this GitHub repo, go to Settings, then Secrets and variables, then Actions, then New repository secret. Name it `EXPO_TOKEN` and paste the token. Don't paste it anywhere else.
3. **First build, done once on any computer with Node 22.** EAS can't create the Android signing key in CI, so the very first build has to be run by hand:
   ```bash
   git clone https://github.com/munchspace/tradeway-mobile && cd tradeway-mobile && npm ci
   npx eas-cli@latest login
   npx eas-cli@latest build --profile preview --platform android   # answer "Generate new keystore"
   ```
   EAS keeps the key on its servers. Every later build runs from GitHub with no questions.
4. iOS: once the Apple Developer organization account is active, run the same command with `--platform ios` once and sign in to Apple when it asks. After that, use "Run workflow" → `ios` in GitHub Actions.

**Every day**
- Each push to `main` runs **Checks** (typecheck, lint, both bundles) and starts an **Android test build**. The build link appears in the Actions log and on expo.dev; testers install the APK from that link.
- For iOS, or to rebuild by hand: Actions → "Test build (EAS)" → Run workflow. This works from a phone browser too.

Bundle ID / package: `io.munchspace.tradeway`. Change it before the first store build if the licensed entity needs a different one.

## Rules

- Never fetch `payouts.mid_rate`, `payouts.spread_bps`, `cards.pan` or `cards.cvv` in this app. Customers don't see spreads, and card secrets need a separate verified reveal.
- Money only moves through server RPCs (`create_payout`, `create_fx_quote`, `execute_conversion`, `set_card_status`). The app never calculates a balance it relies on.
- Keep `src/lib/database.types.ts` in step with the web repo's `src/integrations/supabase/types.ts`.
