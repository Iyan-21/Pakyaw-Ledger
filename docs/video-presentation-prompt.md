# Prompt for Claude — Pakyaw Ledger 2-minute video + defense Q&A

Paste everything below into Claude. It is written as a direct brief for the assistant.

---

## 1. Your role

You are a video producer, motion designer, and technical storyteller. You are helping a three-person Capstone 1 team present **Pakyaw Ledger** in a **2-minute video** for their final project presentation, and prepare a **Q&A cheat sheet** for the defense.

The professor has signalled that he asks about **the app itself** and **the learning objectives**. Make those two areas especially strong.

## 2. Project facts (use these, do not invent)

- **Project title:** Pakyaw Ledger: A Privacy-First Neighborhood Trade Discovery and Photo-Confirmed Job Ledger Application for Cebu Communities
- **Course:** Capstone and Research 1
- **Instructor:** Ralph P. Laviste
- **Section:** GO2
- **Group code:** 2627-sem1-it332-18
- **Date on documents:** December 16, 2026
- **Team:**
  - Ian Joreim Abesia — 23-4468-822
  - Ave Cyril Antolijao — 21-4147-391
  - Snyd Jabines — 22-4660-812
- **Repository:** https://github.com/Iyan-21/Pakyaw-Ledger (public)
- **Local repo:** `D:\School\Pakyaw-Ledger`

### One-sentence pitch

Pakyaw Ledger is a privacy-first, Bisaya-first platform that helps Cebu homeowners find nearby skilled tradespeople at fair pakyaw prices, and helps workers build a verified record of finished jobs through before/after photo proof — without tracking anyone's exact location.

### The problem

In Cebu neighborhoods, homeowners hire plumbers, electricians, aircon cleaners, carpenters, painters, and masons through referrals or unmoderated social-media posts. Workers rarely have verifiable portfolios, so homeowners cannot judge workmanship or fair fixed-price ("pakyaw") rates, and both sides face safety and privacy risks when hiring strangers. Global gig platforms do not serve Cebu barangays well; local alternatives lack photo-confirmed job records, fair-price benchmarks, and privacy-by-design controls.

### What the app does (implemented)

- Homeowner / worker onboarding with Supabase email-password auth, plus a local demo fallback when `.env` is missing.
- Bisaya (default), Tagalog, and English labels; light and dark themes.
- Worker profiles: trade plus up to six extra trades, skills, price range, bio, and Available / Busy / Off status (Off hidden by RLS).
- Coarse North / Central / South Cebu service zones on OpenStreetMap. No raw worker coordinates.
- Homeowner **Mapa** with server-blurred pins (~150–350 m deterministic offset), trade / Available / Saved filters, and OpenStreetMap attribution.
- **Presyo** fair-price estimator for 10 common Cebu repair tasks across 6 trades, quantity 1–20, verdicts Too low / Fair / Too high, and a jump to the filtered Mapa.
- Address-free service requests with task, quantity, optional quoted price; worker Accept / Decline.
- Mutual arrival confirmation: worker marks arrival, homeowner confirms.
- Before/after job photos: client-side EXIF stripping and re-encode to ≤1600 px JPEG, stored in a private Supabase bucket, homeowner confirms completion.
- Confirmed-job-only ratings and neighbor endorsements; public worker profile with completed jobs and ratings.
- Favorites, "Ibahagi sa pamilya" safety share (worker, task, quantity, quoted price, date — no address or coordinates), in-app notifications, and reporter-only safety reports.
- Row-Level Security on all tables and Security-Definer RPCs for privileged actions.
- Local demo mode with sample workers Kuya Ben, Noy Carlo, and Ate Grace when Supabase is unavailable.

### Tech stack

React Native 0.88.2 + Expo Router ~58.1.0 in TypeScript; Supabase (PostgreSQL, Auth, Storage, RPCs, RLS); OpenStreetMap; Expo Go and browser web preview. Six sequential SQL migrations implement the schema, policies, storage bucket, and RPCs.

### Status — what is done

- Phases 1–5 are implemented: onboarding/auth, profiles and availability, service requests, photo proof and confirmation, and the trust extras (i18n, themes, Presyo, Mapa blur, profiles/ratings, favorites, arrival, share, reports).
- Migration 6 (`20261215000600_profiles_reviews_and_extras.sql`) is applied to the team Supabase project.
- TypeScript check passes with 0 errors (`tsc --noEmit`).
- Web smoke tests pass with zero console errors.
- The 10-step Phase 5 phone checklist was run in Expo Go and passed 10/10.
- Direct Supabase probes confirm the tables and RPCs exist.
- GPS stays off by default; no background-location permissions are present.

### Status — what is NOT done or deliberately out of scope

- **Live GPS:** implemented as a worker-only, foreground-only flow behind `EXPO_PUBLIC_ENABLE_WORKER_LIVE_LOCATION`, which defaults to **false**. Runtime network capture, permission-revocation testing, and active-watcher stop tests on both iOS and Android are still pending, so it is not enabled for the demo. Raw coordinates are never written to Supabase.
- **Push notifications:** deferred; Expo Go cannot receive remote push without an EAS native build. In-app notifications are implemented.
- **Chat, in-app payments, barangay admin portal, public worker portfolios:** out of scope for V1.
- **Real paying customers, production deployment, formal user study, full research paper, commercialization outputs:** these belong to Capstone 2.
- Language and theme choices are session-scoped and reset on reload.

### What is next for Capstone 2 (from the syllabus)

1. Weeks 1–2: MVP validation with users and customers; updated scope and success metrics.
2. Week 3: refactor requirements and design based on validation.
3. Weeks 4–7: complete the full system; performance, security, scalability.
4. Weeks 8–9: test plan, test cases, test reports; pilot or production deployment; functional, integration, system, and acceptance testing.
5. Week 10: enhancements, bug fixes, optimization.
6. Weeks 11–12: onboard paying customer(s); collect usage and payment evidence.
7. Weeks 13–14: analyze data; write the full research paper.
8. Week 15: Lean Canvas, pricing, adoption strategy, pitch deck.
9. Weeks 16–17: final technical, research, and commercial defense; live demo.
10. Week 18: revisions and endorsement.

## 3. The three documents you must reflect accurately

All three are complete and consistent with the repository. Read them if you have access; key points are below.

### Software Project Proposal (`04_Project_Proposal.docx`)

- Parts: Introduction, Objectives, Methods, Expected System, Discussion, Traceability Matrix, References (24 APA 7 entries).
- SMART goals G1–G4:
  - G1: accessible mobile/web onboarding, auth, Bisaya/Tagalog/English, light/dark, ≤3 setup steps, 0 TypeScript errors.
  - G2: discover workers across 6 trades via coarse zones, server-blurred pins (~150–350 m), filters, and a fair-price estimator, with 0 raw coordinates stored or exposed.
  - G3: service request, mutual arrival confirmation, and private EXIF-stripped before/after photo ledger restricted to participants.
  - G4: confirmed-job-only ratings/endorsements, family safety sharing, notifications, reports, and 100% RLS isolation.
- Research questions RQ1–RQ4 map to G1–G4.
- Methods: iterative, phase-gated Agile in five verifiable increments.
- Validation: `tsc --noEmit`, Expo config permission introspection, multi-account RLS checks, Expo Go UAT, headless browser smoke tests.
- Limitations: live GPS off, no push, no admin portal, no chat, no payments, session-scoped theme/language.

### SRS (`05_Software_Requirements_Specification_SRS.docx`)

- 18 requirements: REQ-101–104 (onboarding, i18n, themes, cross-platform), REQ-201–205 (profiles, coarse zones/blurred map, Presyo, GPS-off safeguards, favorites), REQ-301–305 (requests, arrival, EXIF-stripped upload, proof confirmation, private worker stats), REQ-401–404 (ratings/endorsements, family share, reports/notifications, RLS/scope).
- Non-functional requirements: RLS and least privilege on every table; client-side photo compression for prepaid 4G; Bisaya-first usability and light/dark accessibility; strict TypeScript and platform-split map modules.
- Includes a SMART Goals → SRS traceability matrix.

### SDD (`06_Software_Design_Document_SDD.docx`)

- Two-tier serverless architecture: React Native + Expo Router client, Supabase backend.
- 16 screen states in `app/index.tsx`; `estimatorReturnScreen` keeps Back navigation correct (fixed in commit `6ac2283`).
- Six migrations define profiles, worker profiles, location settings, live sessions, service requests, job proofs, reviews, favorites, and reports.
- Security-Definer RPCs: `list_public_worker_summaries`, `get_my_worker_stats`, `submit_service_job_proof`, `confirm_service_job_proof`, `mark_worker_arrived`, `confirm_worker_arrival`, `submit_job_review`, `start_worker_live_session`, `stop_worker_live_session`.
- Privacy design: deterministic MD5 blur around zone centers, EXIF scrubbing, GPS-off gating, private 5 MB JPEG bucket, 15-minute signed URLs, RLS everywhere.
- Includes an SRS → SDD → code traceability table.

## 4. Deliverables

Produce these in `docs/video/` (or paste them in chat if you cannot write files):

1. **`video-script.md`** — a shot-by-shot script for a **2:00 maximum** video:
   - Table columns: timecode, duration, visual, voiceover, on-screen text.
   - 280–320 spoken words (about 145–155 words per minute).
   - 1920×1080, 30 fps, burned-in captions.
   - Every claim must match the facts above.

2. **`qa-script.md`** — a defense cheat sheet:
   - 20–25 likely professor questions with concise first-person answers ("We…").
   - Each answer 2–4 sentences; key questions also get a 15-second short version.
   - Put **app** and **learning objectives** questions first.
   - Include a 30-second elevator pitch and a graceful fallback line for unknown questions.

3. **`team-intro/`** — the React Bits Lanyard team intro:
   - `Lanyard.jsx`, `Lanyard.css`, `TeamIntro.jsx` (or a single standalone HTML file).
   - Use the provided `TEAM` array as the single source of truth.
   - Photos and names must appear; Ave's card must be a clean initials placeholder that can be swapped later by editing one line.
   - If you cannot access the photos, ask me to attach them. Do not generate fake faces.

4. **`storyboard.md`** — a visual storyboard with one line per scene and a description of what the viewer sees.

5. **`recording-guide.md`** — how to record and assemble the video:
   - OBS or browser capture, microphone settings, captioning, and ffmpeg command.
   - If you can render the MP4 yourself, do it and skip the manual steps; state clearly which path you took.

6. **`asset-checklist.md`** — every file needed (photos, logo, screenshots, music), with dimensions and naming.

## 5. Video structure (target beats)

Use this as the backbone, but keep it natural and under 2:00.

| Time | Beat | Must include |
|---|---|---|
| 0:00–0:08 | Hook | A real Cebu hiring moment: referral or Facebook post, no proof, uncertain price. |
| 0:08–0:20 | Team intro | Lanyard cards for Ian, Ave (placeholder), and Snyd; names and student IDs. |
| 0:20–0:38 | Problem | Homeowners fear overpricing and unsafe strangers; workers lack verifiable reputation; existing platforms ignore Cebu barangays. |
| 0:38–0:58 | Solution | One-sentence pitch; four pillars: Discover, Presyo, Proof, Trust & Privacy. |
| 0:58–1:28 | Demo | Mapa blurred pins/filters; Presyo verdict; request/accept; arrival; before/after proof; confirmed rating; share/report. Use real app screen recordings or crisp screenshots. |
| 1:28–1:42 | Done vs not done | Phases 1–5, migration 6, tests; honest limits: GPS off, no payments/chat/push, no real customers yet. |
| 1:42–2:00 | Capstone 2 + close | Validation, deployment, paying customers, research paper, commercialization; end with "Maayong trabaho. Patas nga presyo." and the repo URL. |

The team intro may instead run as a 3-second title card before the hook if that flows better, but it must be present.

## 6. Creative direction

- **Palette (from the app):** canvas `#E8F0ED`, paper `#FFFFFF`, ink `#14201E`, teal `#0F6B63`, teal-light `#DAEFEA`, amber `#B87D00`, red `#B3261E`. A dark-mode variant may use canvas `#0D1715`, paper `#162320`, ink `#EAF3F0`, teal `#2CB1A3`.
- **Type:** clean geometric sans (Inter, Manrope, or similar). Large numbers, short labels, generous spacing.
- **Tone:** calm, confident, local, student-made. No corporate stock footage, no fake users, no fake testimonials.
- **Motion:** simple cuts, soft fades, subtle push-ins on screenshots. The Lanyard is the only playful 3D element; everything else stays legible.
- **Audio:** royalty-free soft background bed, ducked under the voiceover. If I record my own voice, leave a clean gap; if you use TTS, use a natural voice and keep pronunciation consistent.
- **Captions:** burned in, high contrast, 2 lines maximum. Explain Bisaya terms in English on first use.
- **Pacing:** no shot longer than 6 seconds except the demo walkthrough; no text wall.

## 7. Team intro — Lanyard specification

Use the **React Bits Lanyard** component (JavaScript + CSS, dependency `three`). If you do not have the source, fetch it from `https://reactbits.dev/components/lanyard` or ask me to paste it.

### Data

```jsx
const TEAM = [
  { name: 'Ian Joreim Abesia', id: '23-4468-822', photo: '/team/ian.jpg', initials: 'IA' },
  { name: 'Ave Cyril Antolijao', id: '21-4147-391', photo: null, initials: 'ACA' }, // TODO: add Ave's photo
  { name: 'Snyd Jabines', id: '22-4660-812', photo: '/team/snyd.png', initials: 'SJ' },
];
```

### Fallback card for a missing photo

Generate an SVG data URL so Ave's card looks intentional, not broken. Replacing `photo: null` with a file path must be the only change needed later.

```jsx
const initialsCard = ({ name, initials }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1125">
    <rect width="100%" height="100%" fill="#0F6B63"/>
    <text x="50%" y="44%" fill="#EAF3F0" font-family="Arial, sans-serif" font-size="180"
      font-weight="700" text-anchor="middle">${initials}</text>
    <text x="50%" y="56%" fill="#B8DBD0" font-family="Arial, sans-serif" font-size="34"
      text-anchor="middle">${name}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
```

### Card composition

- **Front:** the member photo, portrait crop, face centered.
- **Back:** a generated name card with the member's full name, student ID, and "Capstone 1 · GO2".
- **Lower third (on screen):** full name + student ID, so the name is readable even if the card does not flip.

### Suggested props

```jsx
<Lanyard
  frontImage={member.photo ?? initialsCard(member)}
  backImage={nameCard(member)}
  orientation="portrait"
  finish="glossy"
  metal="silver"
  cardColor="#FFFFFF"
  cornerRadius={0.25}
  size={0.62}
  anchor="center"
  strapLength={0.45}
  strapColor="#0F6B63"
  strapWidth={0.8}
  gravity={1}
  damping={0.55}
  elasticity={0.5}
  breeze={0.35}
  interactive
  intro
/>
```

- Show **one lanyard at a time** for 3.2–3.5 seconds each to keep 60 fps; three WebGL canvases at once may stutter on a laptop.
- If WebGL is unavailable in your renderer, export still frames of each card and animate them with CSS; do not replace the photos with stock images.
- Keep the `TEAM` array at the top of the file with a comment: `// To add Ave's photo: drop ave.jpg in /public/team and set photo: '/team/ave.jpg'`.

### Photo files I will provide

- Ian: attach `ian.jpg` (source on my machine: `C:\Users\abesi\OneDrive\Pictures\60816e51-92a7-4edc-a873-80278300f257me.jfif`).
- Snyd: attach `snyd.png` (source on my machine: `C:\Users\abesi\AppData\Local\JetBrains\IntelliJIdea2026.3\air\prompt-attachments\AIR_Screenshot_2026-12-16_01-21-06.png`).
- Ave: no photo yet; use the initials placeholder.

If you cannot read those paths, ask me to attach the two images. Save them under `public/team/` (or `docs/video/public/team/`) and reference them with the paths in `TEAM`.

**Privacy:** the repository is public. Do **not** commit the personal photos. Keep `public/team/` local (add it to `.gitignore`) or use the photos only in the local video build. If Snyd's file is a screenshot rather than a clean portrait, crop to the face or ask me for a better photo.

## 8. Q&A script requirements

The professor's known focus is **the app** and **the learning objectives**. Start with those.

### Categories and questions to cover

**A. The app (must be first)**

1. What is Pakyaw Ledger in one sentence?
2. Who are the users, and what problem do you solve for each?
3. Why Cebu? Why Bisaya-first?
4. How is this different from TaskRabbit, GoodWork.ph, or a Facebook group?
5. Walk us through the main user flow from opening the app to a confirmed job.
6. What does "pakyaw" mean, and how does Presyo decide a quote is fair?
7. How does the blurred Mapa work without exposing worker locations?
8. What happens when a worker is untrusted or a homeowner reports someone?
9. What is implemented today, and what is still a prototype?

**B. Learning objectives / CLOs (must be second)**

10. Which course learning outcomes does this project address?
11. How did you identify and validate the problem? (CLO 1)
12. What engineering methodology did you use? (CLO 2)
13. How are you evaluating effectiveness, usability, or performance? (CLO 3)
14. What empirical data do you have so far? (CLO 4)
15. What is your commercialization or deployment plan? (CLO 5)
16. How does this video and your documentation demonstrate communication? (CLO 6)
17. What did you learn as a team that you could not learn from lectures alone?

**C. Requirements and design**

18. How many requirements do you have, and how are they traced?
19. Why did you choose Supabase and React Native/Expo?
20. What are the most important non-functional requirements?
21. Show one requirement that changed after design or testing.

**D. Privacy, security, and trust**

22. How do you protect worker location privacy?
23. How do you prevent fake reviews?
24. How does Row-Level Security work in your system?
25. How do you handle photo metadata and private job proof?
26. Why is live GPS off, and what would it take to enable it?

**E. Testing and limitations**

27. How did you test the system?
28. What is the biggest limitation of your current MVP?
29. What would you do differently if you started again?

**F. Capstone 2 and commercialization**

30. What are your next steps for Capstone 2?
31. Who would pay for this, and what is the business model?
32. What evidence of actual usage do you plan to collect?

### Answer rules

- First person plural: "We built…", "We chose…".
- 2–4 sentences per answer. Lead with the direct answer, then one supporting fact.
- Use numbers where they help: 25 RRL sources, 18 requirements, 6 migrations, 6 trades, 3 zones, 10 Presyo tasks, 1–20 quantity, ~150–350 m blur, ≤1600 px JPEG, 5 MB bucket, 15-minute signed URLs, 10/10 phone checklist, 0 TypeScript errors.
- Be honest about what is not done. Do not claim live GPS, homeowner tracking, payments, chat, push notifications, an admin portal, real paying customers, a production deployment, or a formal user study.
- For CLO 3–4, say the current work is technical verification and internal UAT; the formal usability evaluation (for example, SUS) and usage analytics are planned for Capstone 2.
- If a question is outside the project, use: "That's outside our current scope. What we can say is…" and return to a known fact.
- Avoid reading from the slide; the Q&A answers should sound spoken.

### Learning objectives mapping (use this in answers)

| CLO (from the syllabus) | What the project shows now | What to say |
|---|---|---|
| 1. Identify and validate real-world problems through stakeholder engagement and literature review | 25-source RRL, Cebu-specific problem statement, existing-solutions analysis | "We grounded the problem in 25 peer-reviewed sources and the local Cebu hiring context. Formal stakeholder validation is part of our Capstone 2 plan." |
| 2. Design and implement with appropriate engineering methodologies | Phase-gated Agile, SRS, SDD, TypeScript, Expo, Supabase, six migrations, five increments | "We used phase-gated Agile: each increment ended with verification before the next one started." |
| 3. Apply research methods to evaluate effectiveness, usability, or performance | Technical verification, headless browser checks, Expo Go UAT, RLS probes | "Capstone 1 focused on building and technical verification; Capstone 2 will run the formal usability test and collect metrics." |
| 4. Analyze and interpret empirical data | No formal empirical dataset yet | "We do not claim empirical results yet. The Capstone 2 plan covers SUS, task success, and usage analytics." |
| 5. Develop a commercialization or deployment plan | Scope and target users defined; business work is next semester | "Capstone 2 covers the Lean Canvas, pricing, paying customers, and deployment evidence." |
| 6. Communicate technical, research, and business outputs | Proposal, SRS, SDD, RRL, repository, this video, defense | "These documents and this demo are the communication output; the traceability matrix connects goals to code." |

## 9. Accuracy guardrails

Do **not** say or imply:

- that live GPS or homeowner tracking is enabled;
- that raw worker coordinates are stored or shown;
- that the app is deployed to production or has real paying customers;
- that push notifications, chat, payments, or a barangay admin portal exist;
- that a formal user study, SUS result, or statistical analysis has been completed;
- that the team conducted stakeholder interviews unless I explicitly confirm it;
- that the project is "finished" — it is a Capstone 1 MVP with a clear Capstone 2 plan;
- that personal team photos belong in the public repository.

Do say:

- "implemented and verified in our demo";
- "migration 6 is applied";
- "the 10-step phone checklist passed";
- "GPS is off by default, and the worker-only live flow is behind a flag";
- "the next step is validation, deployment, and paying-customer evidence in Capstone 2."

## 10. Output format and workflow

1. **First, tell me which production path you can take:**
   - (a) you can render an MP4;
   - (b) you can build and record an HTML/React stage;
   - (c) you can only deliver the script, storyboard, component, and recording guide.
2. Then produce the deliverables for that path. Do not pretend to render a video if you cannot.
3. Keep the video at or under **2:00**. If the script runs long, cut narration, not facts.
4. Put the full script and Q&A in separate files so I can rehearse them.
5. If you need a decision from me, ask at most three questions before starting: voiceover (my voice or TTS), music, and whether you can use the photos.

## 11. Reference: exact facts to reuse

- 25 scholarly sources in the RRL (5 per member; 3-member team redistributed).
- 18 SRS requirements: REQ-101–104, 201–205, 301–305, 401–404.
- 6 SQL migrations; migration 6 adds profiles extras, reviews, favorites, reports, map blur RPC, and worker stats.
- 6 trades: Plumber, Electrician, Aircon cleaner, Carpenter, Painter, Mason.
- 3 service zones: North, Central, South Cebu.
- 10 Presyo tasks; quantity 1–20; verdicts Too low / Fair / Too high.
- Blur: deterministic MD5 offset around zone centers, ~150–350 m; no raw coordinates stored.
- Photos: EXIF stripped on device, re-encoded JPEG ≤1600 px, private bucket, 5 MB limit, 15-minute signed URLs.
- Live session: worker-only, foreground-only, 15-minute cap in the app; flag default `false`.
- Tests: `tsc --noEmit` 0 errors; web smoke tests zero console errors; 10/10 Expo Go Phase 5 checklist; Supabase table/RPC probes pass.
- Repository: `https://github.com/Iyan-21/Pakyaw-Ledger`; default branch `main` = `demo-ready`.

## 12. Closing line for the video

Use one of these, or a close variation:

- "Maayong trabaho. Patas nga presyo." (Good work. Fair price.)
- "Pakyaw Ledger — trust you can see, without tracking where you live."

Keep the final frame on the app name, the repo URL, and the team names.
