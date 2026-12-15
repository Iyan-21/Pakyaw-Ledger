// Keep device location completely inactive until the privacy checklist is approved.
// Do not set this to true for the demo build.
export const workerLiveLocationEnabled =
  process.env.EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION === 'true';
