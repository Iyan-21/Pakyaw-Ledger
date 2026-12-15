# Demo setup guide

Quick runbook for demo day. Start with the normal Supabase demo; if the backend or network is unavailable, switch to the local fallback.

## Normal demo (Supabase)

Requirements: Node.js LTS, npm, and a `.env` with the project URL and publishable key (copy `.env.example`).

1. Confirm migrations 1-6 are applied in order under `supabase/migrations/`. The Phase 5 features (blurred map pins, favorites, ratings, arrival, reports, worker stats) need migration 6 (`20261215000600_profiles_reviews_and_extras.sql`).
2. Install and run:

   ```bash
   npm ci
   npm run web
   ```

   For Expo Go on Android, run `npm start` instead; the phone and laptop must be on the same network (or use the tunnel).
3. Sign in with the team's homeowner and worker demo accounts.
4. Keep GPS off: `EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION` stays unset or `false`.

## Fallback: local demo mode (no Supabase)

Use this when `.env` is missing, Supabase is down, or the venue network is unreliable. The app shows sample Cebu workers and keeps the account in memory. Install dependencies while online; after that the fallback itself runs without internet, except the map tiles.

### Windows (PowerShell)

```powershell
Move-Item .env .env.demo-bak
npm run web
# after the demo:
Move-Item .env.demo-bak .env
```

For Expo Go, run `npm start` instead of `npm run web`. The phone still needs to reach the laptop on the local network.

### macOS / Linux

```bash
mv .env .env.demo-bak
npm run web
# after the demo:
mv .env.demo-bak .env
```

### Verify local demo mode

- The top bar shows `DEMO · BISAYA · CEBU`.
- The role screen footer says `Demo mode · No real account or location saved`.
- After creating a local account, the home screen lists **Kuya Ben**, **Noy Carlo**, and **Ate Grace**.
- If it still says `Connected to Supabase`, `.env` was loaded: move it away and restart the dev server.

### What works locally

- Role selection, local account creation, Bisaya / Tagalog / English labels, light / dark theme.
- Sample worker listings, trade / Available / favorites filters, worker profiles with demo stats.
- Presyo fair-price estimator.
- Mapa screen and blur/zone copy (the OpenStreetMap iframe needs internet for tiles).

### What does not persist

- No database writes: service requests, photo proof, ratings, favorites, arrival, and reports are not saved.
- Language and theme choices reset on reload.
- Requests and proof screens need Supabase sign-in.

### Cleanup

Restore `.env` before the next Supabase demo and confirm no secrets are staged:

```bash
git status
```

## If the port is busy

Expo picks the next free port automatically and prints it. To pin one:

```bash
npm run web -- --port 8090
```

## Expo Go cannot connect to the dev server

If scanning the QR never opens the project:

1. Put the phone and laptop on the same Wi‑Fi (not mobile data, not a guest network).
2. VPN adapters (Radmin VPN, corporate VPN) can make Expo advertise the wrong address. Pin the Wi‑Fi IPv4 for the session (Windows PowerShell):

   ```powershell
   $env:REACT_NATIVE_PACKAGER_HOSTNAME="192.168.1.53"; npm start
   ```

   Replace `192.168.1.53` with the laptop's Wi‑Fi IPv4 from `ipconfig`. The terminal should print `exp://192.168.1.53:8081`.
3. Allow Node.js through Windows Firewall if prompted.
4. Still stuck? Use a tunnel: `npx expo start --tunnel` (installs `@expo/ngrok` once and needs internet).
5. Update Expo Go from the app store — it only supports the current SDK.

## Demo-day reminders

- Live GPS stays off; do not enable `EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION`.
- Worker pins on the map are server-blurred zone offsets, never raw coordinates.
- Keep `.env` out of Git; only `.env.example` is committed.
- Have the local fallback tested once before presenting, then restore `.env`.
