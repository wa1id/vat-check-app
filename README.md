# VAT Check EU

Monorepo with:

- `apps/api`: Next.js 16 backend for Vercel
- `apps/mobile`: Expo SDK 55 React Native app using Expo dev builds
- `packages/shared`: shared VAT types and normalization helpers

## What It Does

- Validates EU VAT numbers against the official VIES SOAP service
- Maps SOAP responses into a JSON REST API
- Uses device language in the mobile app with English fallback
- Saves recent lookups locally on the device
- Includes a subscription paywall with 2 free lookups, then unlimited lookups after purchase

## Workspace Commands

```bash
pnpm dev:api
pnpm dev:mobile
pnpm --filter mobile android
pnpm --filter mobile android:open
pnpm --filter mobile build:ios:dev
pnpm lint
pnpm typecheck
pnpm test
```

## Local Development

1. Start the backend:

```bash
pnpm dev:api
```

2. Create or install a dev build.

For local Android development:

```bash
pnpm --filter mobile android
```

For EAS development builds:

```bash
cd apps/mobile
eas build --platform android --profile development
```

For iOS development builds from WSL, use EAS cloud builds:

```bash
cd apps/mobile
npx eas device:create
npx eas build --platform ios --profile development
```

Notes:

- this requires an Apple Developer account
- the first iOS internal build requires interactive Apple credential setup
- EAS will register your device and create the provisioning profile for the dev build

3. Start the Expo bundler for the installed dev client in another terminal:

```bash
pnpm dev:mobile
```

This runs `expo start --dev-client --tunnel`.

4. Optional: set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env.local` when you want to target a deployed API or a specific LAN address.

5. For subscriptions, also add RevenueCat configuration to `apps/mobile/.env.local`:

```bash
EXPO_PUBLIC_RC_API_KEY=test_KfMSbKlPDulqUOlBuYevyPaQYaY
EXPO_PUBLIC_RC_ENTITLEMENT_ID=VAT Check EU Pro
```

Optional platform-specific overrides:

```bash
EXPO_PUBLIC_RC_APPLE_API_KEY=appl_your_revenuecat_apple_key
EXPO_PUBLIC_RC_GOOGLE_API_KEY=goog_your_revenuecat_google_key
```

If `EXPO_PUBLIC_API_URL` is not set, the Expo app will:

- use `http://localhost:3000` on local web/desktop flows
- try to infer a LAN URL from the Expo dev host for device testing

## API Endpoints

### `GET /api/health`

Returns a small health payload.

### `POST /api/vat/lookup`

Request body:

```json
{
  "vatNumber": "IE6388047V"
}
```

You can also send separate values:

```json
{
  "countryCode": "IE",
  "vatNumber": "6388047V"
}
```

## Deployment

### API

- Import `apps/api` into Vercel as a Next.js project
- No secret environment variables are required for the VIES integration
- GitHub repository: `https://github.com/wa1id/vat-check-app`

Manual Vercel setup:

1. Import `wa1id/vat-check-app` from GitHub
2. Set the Root Directory to `apps/api`
3. Keep `pnpm` as the package manager
4. No runtime environment variables are required for the backend
5. Deploy

### Mobile

- Point the app at the deployed API with `EXPO_PUBLIC_API_URL`
- Use Expo dev builds instead of Expo Go
- `apps/mobile/eas.json` includes a `development` profile for internal dev-client builds

Subscription setup:

1. Install the SDKs if you are reproducing this outside this repo:

```bash
npm install --save react-native-purchases react-native-purchases-ui
```

2. Create a RevenueCat project for the app
3. Connect App Store Connect and Google Play
4. Create entitlement `VAT Check EU Pro`
5. Create store products for your app, for example:
   - `vatcheckeu_lifetime`
   - `vatcheckeu_yearly`
   - `vatcheckeu_monthly`
6. Create a current/default offering in RevenueCat
7. Add packages to that offering using RevenueCat's built-in package types:
   - `lifetime`
   - `annual` for the yearly plan
   - `monthly`
8. Attach the corresponding store products to those packages
9. Create a RevenueCat paywall for the current offering
10. Optionally configure Customer Center in the RevenueCat dashboard if your plan includes it
11. Add the RevenueCat API key and entitlement to `apps/mobile/.env.local`
12. Rebuild the iOS/Android dev client because `react-native-purchases-ui` is a native dependency

Development testing for in-app purchases:

1. Use a fresh dev build that already includes `react-native-purchases` and `react-native-purchases-ui`
2. Start Metro with `pnpm dev:mobile`
3. Set `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_RC_API_KEY`, and `EXPO_PUBLIC_RC_ENTITLEMENT_ID` in `apps/mobile/.env.local`
4. On iPhone, test with an Apple sandbox tester account through App Store Connect purchases
5. Use the app normally: the first 2 successful VAT lookups are free
6. On the 3rd lookup, RevenueCat presents the paywall if the user does not have `VAT Check EU Pro`
7. The paywall can sell lifetime, yearly, or monthly depending on the current offering configuration
8. RevenueCat updates customer info and entitlements in-app after purchase or restore, unlocking unlimited lookups immediately
9. If Customer Center is configured, subscribed users can manage their subscription from inside the app

Notes:

- changing `.env.local` values like `EXPO_PUBLIC_API_URL` does not require a new native build, but you do need to restart Metro
- adding or changing native libraries such as `react-native-purchases` or `react-native-purchases-ui` does require a new iOS/Android dev build
- Apple sandbox subscriptions renew on an accelerated test schedule, so you can verify renewals and expirations quickly

## Verification

Verified locally with:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm --filter api build`
- runtime smoke test against `http://127.0.0.1:3000/api/vat/lookup`
