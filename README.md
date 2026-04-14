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

## Verification

Verified locally with:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm --filter api build`
- runtime smoke test against `http://127.0.0.1:3000/api/vat/lookup`
