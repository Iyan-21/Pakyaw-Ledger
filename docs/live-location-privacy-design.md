# Worker-only live location design

## Decision

Live location is designed as a worker-only view on the worker's device. Homeowners cannot view, query, subscribe to, or track a live position. The foreground watcher is implemented behind a default-off feature flag and must stay disabled until the checks below are complete.

## Data boundary

- The device requests foreground location permission only after the signed-in worker opts in and taps Start. A control session is created only after permission is granted.
- Use Expo `Location.watchPositionAsync`, which reports updates while the app is foregrounded. Do not use background-location tasks or services.
- Raw position values stay in short-lived app memory and are used only to draw the worker's own map marker. Do not write them to Supabase, AsyncStorage, URLs, logs, analytics, crash reports, or homeowner-facing queries.
- Supabase receives only worker session control data (`user_id`, `expires_at`, and `created_at`). The existing RPCs enforce opt-in, a maximum duration, and stop behavior. No homeowner RPC or session lookup is provided.
- Stopping clears the in-memory position and subscription. Expiry, app backgrounding, sign-out, Off status, permission revocation, or an unrecoverable location error must all stop the watcher. Stop locally immediately; send the session-stop RPC as a separate cleanup action.
- Do not resume a location watcher automatically after a reload or app restart. Require a new foreground opt-in and explicit start.

## Permission and failure behavior

- Ask for foreground permission only after the worker taps Start, with copy that says the position stays on this device and is not shown to homeowners. Do not create a session if permission is denied.
- If permission is denied, approximate access is unavailable, or location services are off, keep the session stopped and offer a clear explanation. Never fall back to background access.
- Do not add iOS `Always` location modes or Android `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION`, or background task configuration.
- If the app backgrounds, stop the watcher immediately. Server expiry is a fallback for session metadata if a stop request cannot reach Supabase; it is not a reason to keep collecting in the background.

## Map provider note

The map uses OpenStreetMap tiles. If a future worker-only map recenters around the worker, the tile server can infer the approximate viewed area from requested tiles even though no raw coordinate is sent to Supabase. Do not put the raw location in tile URLs, geocoding requests, or marker endpoints. Reassess tile-provider privacy before enabling the live marker.

## Required verification before enabling GPS

1. Confirm the app config and generated native permission manifests contain foreground location permission only, with no background location mode or service.
2. Confirm a fresh install requests no location permission until the opted-in worker explicitly taps Start.
3. With permission granted, inspect network requests and Supabase tables: raw latitude/longitude and location history must not leave the device or appear in the database. Account for the documented tile-provider inference.
4. Test stop behavior on iOS and Android for expiry, backgrounding, sign-out, Off status, permission revocation, and app termination/restart.
5. Confirm a homeowner account cannot read any session or live-position data and sees only the saved coarse service-area label.

## Current implementation status

The app contains a worker-only foreground location flow, guarded by `EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION`, which defaults to `false` in `.env.example` and when unset. With the default value, the view displays only the saved broad area and never asks for location permission or starts a session. Do not set the flag to `true` until the pending checks below pass.

The gated flow uses foreground permission only after the worker taps Start, starts the existing maximum-15-minute session, holds position and accuracy in component memory, and renders them only in the native worker map. The watcher is stopped and local position cleared on screen exit, backgrounding, expiry, sign-out, Off, watcher error, and component unmount. The web build refuses to request location and does not place live coordinates in OSM embed URLs. No coordinate is written to Supabase, AsyncStorage, logs, or URLs. OpenStreetMap tile requests can still reveal the approximate displayed area to the tile provider.

Expo config introspection confirms Android has only `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION`; iOS has `NSLocationWhenInUseUsageDescription` only. There are no iOS Always keys or location background mode, Android background/foreground service permissions, or motion permission string. Homeowner listings query worker profiles only; the live-session migration enables RLS and revokes direct client grants, and there is no homeowner live-position lookup. The team's Supabase SQL Editor confirmed `has_table_privilege` is `false` for both `anon` and `authenticated` on `worker_live_sessions`, so neither role can directly read the table.

Source review confirms the live flow calls only the start/stop session RPCs, which carry expiry metadata; coordinates remain in component state and the map. Runtime network capture during an active watcher, permission revocation, and active-watcher stop behavior on both iOS and Android remain pending. GPS is off by default until those checks pass.

The team tested the default-off flow in Expo Go: the worker view showed only the broad service area, no GPS permission prompt appeared, and a homeowner could not access the worker view. This confirms the disabled UI path only; it does not verify an active location watcher or backend access beyond the configured RLS policies.

GPS remains disabled until these checks pass.
