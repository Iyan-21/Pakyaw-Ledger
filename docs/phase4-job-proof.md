# Phase 4: worker job log and photo proof

## Scope

After a worker accepts a service request, the worker can attach a before photo and an after photo and send them privately to the requesting homeowner. The homeowner can review both photos on the request card and confirm the completed job, which updates the request status to Completed.

This slice does not include public worker portfolios, chat, payments, or GPS. GPS remains disabled.

## Privacy and access

- Selected photos are resized (max 1600 px on the longest side) and re-encoded to JPEG on the device (`exif: false` in the system photo picker and JPEG re-encoding via `expo-image-manipulator`) before upload; the original asset is never uploaded.
- Android legacy storage, camera, and microphone permissions are blocked (`READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `CAMERA`, `RECORD_AUDIO` removed in `app.json`), and `launchImageLibraryAsync` uses `legacy: false` so only the system photo picker is used.
- Proof photos are stored in the private `service-job-proof` Supabase Storage bucket (`public = false`, 5 MB file limit, `image/jpeg` only) at fixed `<service_request_id>/before.jpg` and `<service_request_id>/after.jpg` paths.
- Only the assigned worker can upload or replace incomplete proof images for an `accepted` request. The requesting homeowner can read the images only after both photos are submitted via `submit_service_job_proof`, using short-lived (15-minute) signed URLs.
- Only the requesting homeowner can confirm pending proof via `confirm_service_job_proof`.

## Supabase setup

1. Ensure [`20261215000400_service_requests.sql`](../supabase/migrations/20261215000400_service_requests.sql) has already been applied.
2. Apply [`20261215000500_job_photo_proof.sql`](../supabase/migrations/20261215000500_job_photo_proof.sql) **once** in the Supabase SQL Editor.

## Expo Go review

1. Sign in as a worker, open **Incoming service requests**, and make sure at least one request is **Accepted** (or accept a pending request).
2. Tap **Add before-and-after proof**, choose a **Before** photo and an **After** photo, and tap **Send photos for confirmation**.
3. Sign in as the requesting homeowner, open **My service requests**, confirm both before/after photos load, and tap **Confirm completed job**.
4. Confirm the request card changes to **Completed** (`Homeowner confirmed this job.`) for both the homeowner and the assigned worker.
5. Sign in with a second homeowner account and confirm it cannot see the request or open its proof photos.

The team applied the migration and reported that the Expo Go review passed (10/10): the worker submitted before-and-after job photos, the requesting homeowner viewed and confirmed them, the request updated to Completed, and all tests worked with no issues reported.
