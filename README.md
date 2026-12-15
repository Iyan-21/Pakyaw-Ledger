# Pakyaw Ledger

Pakyaw Ledger is an Android-first mobile app concept for helping Cebu homeowners find neighborhood tradespeople and helping workers show a trustworthy record of their work.

## Phase 1 demo

This repository currently contains the Phase 1 onboarding prototype. It includes homeowner/worker role choice, welcome and privacy screens, demo email sign-up, worker trade/profile details, a default fixed service-area pin choice, and an explicit location privacy acknowledgement.

![Pakyaw Ledger Phase 1 home screen](docs/phase1-home-preview.png)

The demo is local-only: accounts and profile details are held temporarily in screen state, no backend is contacted, and no location permission or GPS data is requested. The sample map is an illustration, not a real map. Supabase and persistent account storage will be added after the team creates its project.

The provided HTML mockup is preserved in [`docs/Pakyaw-Ledger-Reference-Mockup.html`](docs/Pakyaw-Ledger-Reference-Mockup.html) as a design reference. The mobile UI is built with React Native and Expo Router, not by embedding that HTML.

## Demo day setup

This branch is the demo fallback. It includes the Phase 1 onboarding flow and a local Phase 2 interaction prototype for worker availability (Available, Busy, Off) and location privacy. The demo app does not connect to Supabase and works without API keys. Signup and availability choices use temporary in-app state; refreshing or restarting the app clears the demo data.

### Requirements

- Node.js LTS and npm
- The repository cloned to your computer
- For the browser demo: a current browser
- For Expo Go: Expo Go installed on an Android phone and the computer and phone on the same network (or use the tunnel option shown by Expo if the network blocks local connections)

### Install and run in a browser

Open a terminal in the repository folder and run:

```bash
npm ci
npm run web
```

Open the local URL printed by Expo in your browser. Keep the terminal running while presenting.

### Run on a phone with Expo Go

From the repository folder, run:

```bash
npm ci
npm start
```

Scan the displayed QR code with Expo Go on Android. Keep the development server running. If the phone cannot connect, check that both devices are on the same network, or select Expo's tunnel connection option.

### What this demo does and does not do

- Homeowner and worker onboarding flows are clickable.
- Worker availability can be changed between Available, Busy, and Off on the completion screen. This only changes the local demo display; it does not publish availability to homeowners.
- Worker profile and location-choice data are temporary demo state and are not saved to an account or database.
- Any displayed map/pin is illustrative. It does not use GPS, request location permission, or represent a saved coordinate.
- Selecting the optional live location choice is only a UI demonstration. It does not start live location sharing.
- This demo app has no real authentication, persistent storage, real map, live location sharing, or backend-enforced location privacy.

For Android native build setup, use the [Expo environment setup guide](https://docs.expo.dev/get-started/set-up-your-environment/). If a native Android build fails, use the browser or Expo Go instructions above for the demo; those do not require building a standalone Android app.

## Phase status

- **Phase 1:** local demo onboarding and worker profile/location-choice flow.
- **Phase 2 foundation:** initial Supabase profiles, worker listings, availability, and private location-preference schema is in [`supabase/migrations/20261215000100_phase2_profiles_and_availability.sql`](supabase/migrations/20261215000100_phase2_profiles_and_availability.sql). The team reports applying it; the SQL Editor confirms all three tables have RLS enabled and policies. User-level access behavior still needs testing.
- **Supabase client setup:** the app client is in [`lib/supabase.ts`](lib/supabase.ts). Copy `.env.example` to `.env` and add the Project URL and publishable key from Supabase. These are client-side values, not passwords; never use a secret/service-role key in the app. The current onboarding still uses local demo account state until authentication is integrated.
- **Still to do:** complete Supabase authentication and profile integration, test allowed and denied access with separate accounts, and design the real map and privacy-safe location service before enabling GPS or live sharing.
- UI copy is English for this first prototype. Bisaya and Tagalog translations are planned for a later iteration.
- Dark theme support and on-device persistence are not implemented yet.

No API keys or secrets are needed for this phase. Keep local credentials and environment files out of Git.
