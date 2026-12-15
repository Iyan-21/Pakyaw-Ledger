# Worker-only live location design

## Decision

If implemented, live location is a worker-only view on the worker's device. Homeowners cannot view, query, subscribe to, or track a live position. The current opt-in preference and session controls do not read GPS.

## Data boundary

- The device requests foreground location permission only after the signed-in worker opts in and explicitly starts a session.
- A future implementation may use Expo `Location.watchPositionAsync`, which reports updates while the app is foregrounded. Do not use background-location tasks or services.
- Raw position values stay in short-lived app memory and are used only to draw the worker's own map marker. Do not write them to Supabase, AsyncStorage, URLs, logs, analytics, crash reports, or homeowner-facing queries.
- Supabase receives only worker session control data (`user_id`, `expires_at`, and `created_at`). The existing RPCs enforce opt-in, a maximum duration, and stop behavior. No homeowner RPC or session lookup is provided.
- Stopping clears the in-memory position and subscription. Expiry, app backgrounding, sign-out, Off status, permission revocation, or an unrecoverable location error must all stop the watcher. Stop locally immediately; send the session-stop RPC as a separate cleanup action.
- Do not resume a location watcher automatically after a reload or app restart. Require a new foreground opt-in and explicit start.

## Permission and failure behavior

- Ask for foreground permission only after the worker starts a session, with copy that says the position stays on this device and is not shown to homeowners.
- If permission is denied, approximate access is unavailable, or location services are off, keep the session stopped and offer a clear explanation. Never fall back to background access.
- Do not add iOS `Always` location modes or Android `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION`, or background task configuration.
- If the app backgrounds, stop the watcher immediately. Server expiry is a fallback for session metadata if a stop request cannot reach Supabase; it is not a reason to keep collecting in the background.

## Map provider note

The map uses OpenStreetMap tiles. If a future worker-only map recenters around the worker, the tile server can infer the approximate viewed area from requested tiles even though no raw coordinate is sent to Supabase. Do not put the raw location in tile URLs, geocoding requests, or marker endpoints. Reassess tile-provider privacy before enabling the live marker.

## Required verification before enabling GPS

1. Confirm the app config and native permission manifests contain foreground location permission only, with no background location mode or service.
2. Confirm a fresh install requests no location permission until the worker starts the opted-in session.
3. With permission granted, inspect network requests and Supabase tables: no latitude/longitude or location history may leave the device or appear in the database.
4. Test stop behavior on iOS and Android for expiry, backgrounding, sign-out, Off status, permission revocation, and app termination/restart.
5. Confirm a homeowner account cannot query any session or live-position endpoint and sees only the saved coarse service-area label.

GPS remains disabled until these checks pass.
