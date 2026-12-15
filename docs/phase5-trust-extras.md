# Phase 5: demo-day trust extras

## Scope

Adds the demo-day layer on top of confirmed jobs: language and theme preferences (Bisaya / Tagalog / English, light / dark), the Presyo fair-price estimator, the Mapa with server-blurred worker pins and trade / Available / favorites filters, public worker profiles with confirmed-job ratings and endorsements, saved workers, arrival confirmation, private worker stats, the "Ibahagi sa pamilya" safety share sheet, and user reports.

This slice does not include live GPS, chat, push notifications, payments, a barangay admin portal, or public worker portfolios. GPS remains disabled.

## Privacy and access

- Worker map pins use `list_public_worker_summaries`, which offsets the selected broad zone by a deterministic server-side blur (~150–350 m spread). Raw worker coordinates are never stored or returned to homeowners.
- Ratings and endorsements are accepted only through `submit_job_review` after the homeowner has confirmed the before/after job proof. `job_reviews` is readable by authenticated users and writable only through the RPC.
- `worker_favorites` is readable and writable only by the owning homeowner account, and only homeowner accounts can save workers.
- `user_reports` rows are readable only by the reporter; an account cannot report itself.
- Arrival timestamps can be set only by the assigned worker on an accepted request (`mark_worker_arrived`), and confirmed only by the requesting homeowner after the worker marks arrival (`confirm_worker_arrival`).
- `get_my_worker_stats` returns private completed-job, quoted-earnings, rating, and endorsement totals only to the signed-in worker.
- The safety share sheet includes the worker name and trade, task, quantity, optional quoted price, and request date. It does not include an address or coordinates.
- Language and theme choices apply immediately but stay in memory for the current app session; they reset on reload.

## Supabase setup

1. Ensure [`20261215000400_service_requests.sql`](../supabase/migrations/20261215000400_service_requests.sql) and [`20261215000500_job_photo_proof.sql`](../supabase/migrations/20261215000500_job_photo_proof.sql) have already been applied.
2. Apply [`20261215000600_profiles_reviews_and_extras.sql`](../supabase/migrations/20261215000600_profiles_reviews_and_extras.sql) **once** in the Supabase SQL Editor.

If migration 6 is missing, favorites, reviews, arrival, blurred map pins, and private worker stats fail against Supabase even though the UI is present.

## Demo review

1. Open **Settings** and switch language (Bisaya / Tagalog / English) and theme (light / dark); confirm tab labels and card copy update immediately.
2. Open **Presyo**, pick a job, set a quantity, and enter a quote below, inside, and above the fair range; confirm the verdict changes and "find workers" opens **Mapa** filtered to that trade.
3. Open **Mapa** and confirm pins stay inside broad zones with the blurred offset, the trade / Available / favorites filters work, and the OpenStreetMap attribution is visible.
4. Open a worker profile and confirm the completed-job count, rating, endorsements, and reviews from confirmed jobs appear.
5. Save and unsave a worker; confirm the star state and favorites filter stay in sync.
6. As the assigned worker, mark arrival on an accepted request. As the requesting homeowner, confirm arrival and confirm the "arrival confirmed at door" state appears for both sides.
7. After the homeowner confirms a valid before/after job proof, submit a rating, comment, and endorsement; confirm the review appears on the worker profile and the worker's private stats update.
8. As the homeowner, open "Ibahagi sa pamilya" and confirm the share sheet includes the worker, task, quantity, quoted price, and date with no address or coordinates.
9. Submit a report from a worker profile and confirm it is visible only to the reporter.
10. Use a second homeowner account to confirm favorites and reports do not leak between accounts.

The team applied migration 6 and reported the Phase 5 review passed: language/theme switching, Presyo estimates, blurred Mapa pins and filters, worker profile ratings, favorites, arrival confirmation, review submission, safety share, and report submission all worked with no issues reported.
