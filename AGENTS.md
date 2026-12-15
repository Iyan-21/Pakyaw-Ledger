# Agent instructions (Pakyaw Ledger)

## GitHub workflow

- Default working branch for demo work: `demo-ready` (remote: `origin/demo-ready`).
- Public repo: `https://github.com/Iyan-21/Pakyaw-Ledger`
- **Never commit** `.env`, secrets, service-role keys, or real credentials. Only `.env.example` may be committed.
- **Never commit** IDE junk (`.idea/`, local caches).
- Do **not** commit or push unless the human explicitly asks.
- Do **not** force-push to `main` / `master`. Prefer `demo-ready` for WIP demo commits.

## Commit message style

Match existing history: short conventional one-liners.

- `feat: …` new user-facing capability
- `fix: …` bug fix
- `docs: …` docs-only change

Examples from this repo:

- `feat: save coarse worker service area`
- `docs: define worker-only live location privacy`

Keep the subject under ~72 characters. Focus on why / outcome, not a file list.

## Before commit

1. `git status` — confirm branch and that no secrets are staged
2. Stage only project files (app, components, constants, lib, supabase, docs, package files)
3. Commit with the style above
4. Push only when asked: `git push -u origin HEAD` (or `git push` if tracking exists)

## Demo / privacy constraints for agents

- Live GPS stays **off** unless the human explicitly asks to enable it (`EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION`).
- Never expose raw worker coordinates to homeowners.
- Apply Supabase migrations in numeric order under `supabase/migrations/` before claiming backend features work.
- Prefer Expo web (`npm run web`) and Expo Go for demos; do not require a native APK unless asked.
