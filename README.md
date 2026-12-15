# Pakyaw Ledger

Pakyaw Ledger helps Cebu homeowners find nearby tradespeople they can trust, and helps workers build a photo-confirmed record of finished pakyaw jobs.

## Demo day (capstone)

Present with **browser web preview** (`npm run web`) or **Expo Go** on Android (`npm start`). Live GPS stays **off**. Worker pins on the homeowner map use server-blurred zone offsets (~150 m+), never raw coordinates.

No Supabase or unreliable venue network? The app runs in **local demo mode** when `.env` is missing — see [`docs/demo-setup-guide.md`](docs/demo-setup-guide.md#fallback-local-demo-mode-no-supabase).

### Requirements

- Node.js LTS and npm
- Cloned repository
- Optional but recommended for the full demo: a team Supabase project with migrations applied (see below)
- Browser for web demo, or Expo Go on Android on the same network (or Expo tunnel)

### Install and run

```bash
npm ci
npm run web
```

For phone:

```bash
npm ci
npm start
```

Copy `.env.example` to `.env` and add the Supabase Project URL plus publishable key when using the live backend. Never commit `.env`. Never put a secret/service-role key in the app.

### What the demo shows

- **Roles & auth:** homeowner / worker onboarding; email/password with Supabase, or local demo mode without `.env`
- **Worker setup:** trade, skills, price range, bio; Available / Busy / Off (Off hidden by RLS)
- **Location privacy:** coarse North / Central / South zones on OpenStreetMap; GPS disabled; no homeowner tracking
- **Service requests:** homeowner sends task + quantity + optional quote; worker accepts/declines
- **Job proof:** before/after photos, homeowner confirmation → Completed
- **Mapa:** homeowner map with blurred pins, trade / Available / favorites filters
- **Presyo:** fair price estimator (too low / fair / too high)
- **Trust extras:** public worker profile, ratings after confirmed jobs, favorites, arrival confirm, “Ibahagi sa pamilya” share sheet, user reports
- **Language & theme:** Bisaya (default) / Tagalog / English; light / dark

### What it does not claim yet

- Live GPS / homeowner tracking / location history
- Push notifications (need a native/EAS build)
- Barangay admin verification portal
- Full chat or paid billing

## Supabase migrations (apply in order in the SQL Editor)

1. `supabase/migrations/20261215000100_phase2_profiles_and_availability.sql`
2. `supabase/migrations/20261215000200_worker_service_area.sql`
3. `supabase/migrations/20261215000300_live_session_safeguards.sql`
4. `supabase/migrations/20261215000400_service_requests.sql`
5. `supabase/migrations/20261215000500_job_photo_proof.sql`
6. `supabase/migrations/20261215000600_profiles_reviews_and_extras.sql` ← needed for map blur RPC, favorites, ratings, arrival, worker stats

If migration 6 is missing, favorites / reviews / arrival / blurred map pins will fail against Supabase even though the UI is present.

## Docs

- Design reference mockup: [`docs/Pakyaw-Ledger-Reference-Mockup.html`](docs/Pakyaw-Ledger-Reference-Mockup.html)
- Live location privacy (GPS remains off): [`docs/live-location-privacy-design.md`](docs/live-location-privacy-design.md)
- Phase 3 requests: [`docs/phase3-service-requests.md`](docs/phase3-service-requests.md)
- Phase 4 photo proof: [`docs/phase4-job-proof.md`](docs/phase4-job-proof.md)
- Phase 5 trust extras: [`docs/phase5-trust-extras.md`](docs/phase5-trust-extras.md)
- Demo setup guide (Supabase + local fallback): [`docs/demo-setup-guide.md`](docs/demo-setup-guide.md)

## Phase status

| Phase | Status |
|---|---|
| 1 Onboarding / auth shell | Done |
| 2 Profiles, availability, zones, privacy safeguards | Done (GPS off) |
| 3 Service requests | Done |
| 4 Before/after photo proof + homeowner confirm | Done |
| 5 Language/theme, Presyo, Mapa blur, profile/ratings, favorites, arrival, share, reports | Done (migration 6 applied; smoke test passed) |

Keep secrets out of Git.
