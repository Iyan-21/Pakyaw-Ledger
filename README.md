# Pakyaw Ledger

Pakyaw Ledger is an Android-first mobile app concept for helping Cebu homeowners find neighborhood tradespeople and helping workers show a trustworthy record of their work.

## Phase 1 demo

This repository currently contains the Phase 1 onboarding prototype. It includes homeowner/worker role choice, welcome and privacy screens, demo email sign-up, worker trade/profile details, a default fixed service-area pin choice, and an explicit location privacy acknowledgement.

![Pakyaw Ledger Phase 1 home screen](docs/phase1-home-preview.png)

The demo is local-only: accounts and profile details are held temporarily in screen state, no backend is contacted, and no location permission or GPS data is requested. The sample map is an illustration, not a real map. Supabase and persistent account storage will be added after the team creates its project.

The provided HTML mockup is preserved in [`docs/Pakyaw-Ledger-Reference-Mockup.html`](docs/Pakyaw-Ledger-Reference-Mockup.html) as a design reference. The mobile UI is built with React Native and Expo Router, not by embedding that HTML.

## Run the demo

Requirements: Node.js LTS and npm. To preview in a browser:

```bash
npm install
npm run web
```

To open the native app through Expo Go or a development build:

```bash
npm start
```

Then scan the QR code with Expo Go on Android. Native builds require the Android development tools described in the [Expo setup guide](https://docs.expo.dev/get-started/set-up-your-environment/).

## Phase status

- **Phase 1 (in progress):** demo onboarding and worker profile/location-choice flow.
- **Later:** Supabase project/auth, real map and privacy enforcement, and the remaining feature phases in the build brief.
- UI copy is English for this first prototype. Bisaya and Tagalog translations are planned for a later iteration.
- Dark theme support and on-device persistence are not implemented yet.

No API keys or secrets are needed for this phase. Keep local credentials and environment files out of Git.
