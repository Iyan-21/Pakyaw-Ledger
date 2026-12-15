# Phase 3: homeowner service requests

## Scope

Homeowners can send a task request to an Available worker. The request includes a short task description, quantity, and optional amount the homeowner says the worker mentioned. The assigned worker can accept or decline. Homeowners can refresh the request list to see the response.

An accepted request is not a confirmed booking or final price. This slice does not include chat, notifications, address collection, payments, job completion, or photos. GPS remains disabled.

## Privacy and access

- A request is readable only by its homeowner and assigned worker through row-level security.
- Only homeowners can create requests, and the database checks that the selected worker is currently Available.
- Only the assigned worker can change a pending request to Accepted or Declined. The client is granted update access only to the `status` column.
- There are no address, latitude, longitude, or location fields on the request table. The form tells homeowners not to put an address in the task description.
- The optional price is informational and is not presented as a binding quote.

## Supabase setup

Apply [`20261215000400_service_requests.sql`](../supabase/migrations/20261215000400_service_requests.sql) once in the Supabase SQL Editor. The Expo UI depends on this table and its policies; account/profile flows continue to work if the migration has not been applied.

## Expo Go review

1. Sign in as a worker and set availability to Available.
2. Sign in as a homeowner, refresh the worker list, and send a request with a task and quantity. Leave the optional price blank once, then try a request with a price.
3. Sign back in as the assigned worker, open Incoming service requests, and Accept or Decline one request.
4. Sign back in as the homeowner, refresh My service requests, and confirm the updated status appears.
5. Confirm a Busy worker cannot be requested from the UI. If availability changes after a homeowner loads the list, the database must reject a new request.
6. Use a second homeowner account to confirm it cannot see the first homeowner's requests. Confirm a worker sees only requests addressed to that worker.

The team applied the migration and reported that the Expo Go review passed: a homeowner sent a request, the worker accepted or declined, the homeowner saw the updated status, and a second homeowner could not access the first homeowner's requests. The team reports no issues in the flow.
