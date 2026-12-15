# Pakyaw Ledger

Pakyaw Ledger is an Android-first mobile app concept for helping Cebu homeowners find neighborhood tradespeople and helping workers show a trustworthy record of their work.

## Phase 1 demo

This repository currently contains the Phase 1 onboarding prototype. It includes homeowner/worker role choice, welcome and privacy screens, demo email sign-up, worker trade/profile details, a default fixed service-area pin choice, and an explicit location privacy acknowledgement.

![Pakyaw Ledger Phase 1 home screen](docs/phase1-home-preview.png)

Without Supabase credentials, the app runs with temporary local demo state. With a root `.env` configured, account, worker profile, and availability flows use Supabase. The sample map remains illustrative: no GPS or real coordinates are used.

The provided HTML mockup is preserved in [`docs/Pakyaw-Ledger-Reference-Mockup.html`](docs/Pakyaw-Ledger-Reference-Mockup.html) as a design reference. The mobile UI is built with React Native and Expo Router, not by embedding that HTML.

## Demo day setup

This branch remains usable as a local demo without Supabase configuration. If the root `.env` contains the Supabase Project URL and publishable key, signup, sign-in, worker profiles, and availability use the team Supabase project instead. Never commit `.env`.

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

If Supabase is not configured, the app labels the account flow as demo mode and keeps data in temporary screen state. With Supabase configured, authentication and worker profile/availability data are stored in the project.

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
- With Supabase configured, email/password authentication, worker profile fields, availability, and location preference are stored in the project. Without configuration, these flows remain local demo state.
- Worker availability can be changed between Available, Busy, and Off. Off hides the worker listing under the current RLS policy.
- Homeowners with Supabase configured can see worker profile cards for Available and Busy workers. Off workers are filtered by the database RLS policy. The cards contain no location fields.
- The worker location screen displays OpenStreetMap and offers coarse North, Central, or South zones. Only the selected zone code is saved; no latitude/longitude is collected or stored. Active homeowners can see the zone label, while Off listings remain hidden by RLS.
- Selecting the optional live location choice stores a private preference only. The worker-only session control test stores an expiry timestamp, not a location, and is capped at 30 minutes. Off clears the session in a database trigger; the app requests stop on backgrounding and sign-out.
- GPS, live coordinate sharing, homeowner tracking, and location history are not implemented. The control session is not a location-sharing feature.

For Android native build setup, use the [Expo environment setup guide](https://docs.expo.dev/get-started/set-up-your-environment/). If a native Android build fails, use the browser or Expo Go instructions above for the demo; those do not require building a standalone Android app.

## Phase status

- **Phase 1:** local demo onboarding and worker profile/location-choice flow.
- **Phase 2 foundation:** initial Supabase profiles, worker listings, availability, and private location-preference schema is in [`supabase/migrations/20261215000100_phase2_profiles_and_availability.sql`](supabase/migrations/20261215000100_phase2_profiles_and_availability.sql). The team reports applying it; the SQL Editor confirms all three tables have RLS enabled and policies. User-level access behavior still needs testing.
- **Approximate service areas:** [`supabase/migrations/20261215000200_worker_service_area.sql`](supabase/migrations/20261215000200_worker_service_area.sql) adds a constrained zone code (north/central/south) to worker listings. Apply it in the Supabase SQL Editor before using the updated app. It stores no coordinates.
- **Live session safeguards:** [`supabase/migrations/20261215000300_live_session_safeguards.sql`](supabase/migrations/20261215000300_live_session_safeguards.sql) adds private worker-only start/stop RPCs and expiry metadata with no coordinates. The team reports applying it and passing expiry, background, sign-out, and Off checks on web and a physical iPhone.
- **Live location privacy decision:** live coordinates, if implemented, stay on the worker's device and are never exposed to homeowners. The design and pre-GPS verification checklist are in [`docs/live-location-privacy-design.md`](docs/live-location-privacy-design.md). GPS remains disabled.
- **Supabase client and auth:** configured in [`lib/supabase.ts`](lib/supabase.ts) and the onboarding flow. Copy `.env.example` to `.env` and add the Project URL and publishable key. The client also accepts the `EXPO_PUBLIC_SUPABASE_KEY` name shown in Supabase's Expo setup screen. Never use a secret/service-role key in the app.
- **Still to do:** define what live location is for while preserving the no-homeowner-tracking rule. No homeowner session lookup exists, live coordinates are not implemented, and GPS remains disabled until a safe coordinate flow is designed and verified.
- UI copy is English for this first prototype. Bisaya and Tagalog translations are planned for a later iteration.
- Dark theme support and on-device persistence are not implemented yet.

No API keys or secrets are needed for this phase. Keep local credentials and environment files out of Git.
