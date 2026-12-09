# SKILL.md — LANCER Frontend Engineering Skill

Use this skill whenever designing, implementing, refactoring, or reviewing any change in `lancer_frontend`.

---

## 1. Pre-Flight Checklist (Mandatory Before Editing)

1. Read [PRD.md](./PRD.md) for the specific domain chapter(s) touched by the task:
   - Identity / Workspace / Shared UX → Chapters 1–4
   - Projects / Positions / Teams / Staffing → Chapters 5–7
   - Tasks / Entries / Milestones / Team Goals → Chapter 8
   - Documents / Folders / Completed Work → Chapter 9
   - Conversations / Notifications → Chapter 10
   - Agents / Sessions / Permissions / Policies → Chapters 11–12
   - External Services / Extensions / MCP → Chapter 13
   - Dashboards / Analytics / Time Bars / Health → Chapter 14
2. Check [ARCHITECTURE.md](./ARCHITECTURE.md) to locate the owning route, shell, section, hook, slice, and any documented legacy gaps in that area.
3. Check [DESIGN.md](./DESIGN.md) for existing tokens, component primitives, and PRD-mandated display rules.
4. Confirm whether all required backend endpoints, payload shapes, and UI states are verified in `src/` or provided by the user. **If any contract is missing, ask instead of guessing.**

---

## 2. Tracing a Feature in `lancer_frontend`

Follow this exact trace path before changing code:

1. **Route entry:** `src/App.jsx` — identify the route, `ProtectedRoute` wrapper, and lazy-loaded component.
2. **Layout shell:** `src/Pages/DashboardClient/DashboardCL.jsx`, `src/Pages/DashboardLancer/DashboardFr.jsx`, or `src/Sections/Client Side/Projects/ProjectIndex.jsx`.
3. **Feature implementation:** `src/Sections/<Surface>/...` or `src/Pages/...`.
4. **Data & state:**
   - REST hooks: `src/hooks/services/useAxiosGetRequest.js`, `src/hooks/services/usePost.js`, `src/hooks/useProject.js`, `src/hooks/useJobs.js`, `src/hooks/useProfile.js`.
   - Axios client: `src/Components/axios/axios.js`, `src/Components/axios/useAxiosPrivate.js`, `src/Components/axios/useRefreshToken.js`.
   - Redux store: `src/store/index.js` and `src/store/slices/*`.
   - Auth storage: `src/utils/useAuth.js`, `src/utils/useGetAuth.js`.
5. **Realtime / Chat / File Transfer:**
   - `src/Components/socket.js`
   - `src/hooks/useChatJoined.js`, `src/hooks/useChatSocket.js`
   - `src/utils/chat/` (`chatConstant.js`, `messageIdentity.js`, `messageProcessor.js`, `socketMessenger.js`, `statusManager.js`).

---

## 3. Domain Enforcement Checklists

### A. Identity, Positions & Access Control (Chapters 1–6)
- Do **not** use `role === 'admin'`, functional job title, or `p-lead` workspace standing to unlock Project Lead or Team Lead controls.
- Keep **Organization Oversight** strictly read-only for non-leading Organization Administrators (no write buttons, no Team Goals, no private items, no team chat).
- Respect the rule that Organization Administrators can only hold `Project Lead` inside a project — never `Team Lead` or `Worker` (`[P6-02]`, `[P7-03]`).

### B. Teams, Staffing & Handovers (Chapter 7)
- Enforce client-side UX alignment with backend rules:
  - Team duration ≥ 1 month, non-empty name.
  - Candidate onboarding only after `post_interview` with four 1–5 rubric scores + 1–5 total score (`[P7-04]`).
  - Block worker removal UI when worker is active Team Lead or holds active non-terminal tasks (`[P7-10]`).
  - Keep Team Lead / Worker team views scoped to their authorized team(s) only (Section 7.10).

### C. Items, Tasks, Entries & Team Goals (Chapter 8)
- Support the 6 canonical Task states (`to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned`) and respect terminal immutability for `completed`/`archived` Tasks and `approved`/`archived` Entries (`[P8-15]`).
- Project Lead UI: allow attaching Tasks to Project Milestones; render child Team Goals as **read-only**; forbid creating/editing/deleting Team Goals or attaching Tasks to them (`[P8-07]`, `[P8-08]`).
- Team Lead UI: allow Team Goal CRUD and attaching Tasks only to goals owned by their led team (or unaligned); forbid attaching to Project Milestones or another team's goals (`[P8-07]`, `[P8-08]`).
- Worker Independent Entry UI: default reviewer to explicit Team Lead, falling back to Project Lead if unleaded; allow explicitly selecting Project Lead only (`[P8-06]`).
- Prevent duplicate submission/claim clicks via in-flight disabled state (`[P8-19]`).

### D. Documents & Assets (Chapter 9)
- Enforce the **1 GB** upload limit (`[P9-14]`) and reject conflicting space/folder placements (`[P9-09]`).
- Display **Completed Work** as a virtual read-only derived collection (`[P9-12]`) and disable/handle refusal of deletion for approved/completed work files and ancestor folders (`[P9-11]`).
- In conversation document copy menus, show **only** the destinations authorized by PRD Section 9.9 for the user's current role and conversation scope (no fallback destination).
- Never render raw storage URLs or internal paths when download fails (`[P9-15]`).

### E. Conversations & Notifications (Chapter 10)
- Never add edit/delete message actions for ordinary participants (`[P10-06]`).
- Deduplicate outbound/incoming messages using `client_message_id` (`src/utils/chat/messageIdentity.js`) so retries never duplicate messages.
- Keep work-item cards strictly inside authorized direct conversations; never mount item management inside Workspace messaging or group rooms.
- Restrict pop-up interruptions to urgent direct-personal notifications; keep all other notifications in the personal inbox.

### F. Agents, Permissions & Policies (Chapters 11–12)
- Render **Parameter Assent** (confirm/edit proposed parameters by conversation user) separately from **Permission Approval** (responsible lead approving a `request` tool call).
- In permission administration UIs, render **Available Choices** and **Current Selection** as distinct controls (`PD-12-01`).
- Distinguish one-time approval from permanent tool allowance; never silently accept or mask rejected permission expansions.

### G. Analytics, Time Bars & Objective Health (Chapter 14)
- **Objective Time Bars (Edge-Computed, `PD-14-01`):**
  - Formula: `max(0, ending_time - start_at) / (due_at - start_at) * 100`.
  - `ending_time` = `completed_at` if `is_completed` is true, else synchronized current time using backend `server_now` offset.
  - Missing/invalid schedule inputs (including `is_completed === true` with missing `completed_at`) → display **Unavailable** (do not keep ticking to now, do not show `0%`).
  - **Do not cap the numeric label at `100%`** (e.g., `120%` fills track to `100%` width and labels `120%`).
  - Refresh live clocks on an interval timer; do not rely on incidental re-renders.
- **Precomputed Backend Metrics:**
  - Display `health_state`, `health_reason`, `computed_at`, task counts, percentages, velocity, turnaround, and review quality directly from backend payloads.
  - Explicitly handle `null` as **Unavailable** — never coerce `null` to `0`.
  - Never substitute 30 days for a calendar month on the client.
  - Use exact PRD wording: **Task turnaround hours**, **Allocated budget**, **All-work completion** (when Tasks + Independent Entries are combined).

---

## 4. Legacy Pitfalls in This Repo (Do Not Copy)

When adding new code, **do not replicate** these existing legacy patterns documented in [ARCHITECTURE.md](./ARCHITECTURE.md):

- Do not copy `calculateProgress`, `projectTimeDiff`, or `dateformatterSlice.getEstimatedDate` for new analytics/time-bar features (they violate PRD Chapter 14).
- Do not hardcode backend URLs like `BASE_URL` in `axios.js` or hardcoded room IDs like `group_chat_${id}_${5}` in `Projects.jsx`.
- Do not rely on `sessionStorage.getItem('PROJECT_ID')` when route params (`useParams()`) are available.
- Do not emit Socket.IO events inside Redux reducers (as in legacy `messengerSlice.js`).
- Do not use inline `style={{ ... }}` objects or clickable `<div>` elements where Tailwind tokens and semantic `<button>` / `<NavLink>` elements apply.
- Do not use `.text-paragraph` from `src/index.css` (`--paragraph-color` is undefined).

---

## 5. Verification & Completion Standard

Before finishing any coding task in `lancer_frontend`:

1. Run `npm run lint` and resolve any ESLint errors introduced by your change.
2. Run `npm run build` to confirm Vite bundles cleanly with zero build errors.
3. Cross-check changed behavior against every relevant rule in [PRD.md](./PRD.md) and [DESIGN.md](./DESIGN.md).
4. In your summary, explicitly list:
   - Files modified (with clickable links).
   - Verification commands run and their results.
   - Any missing backend contracts, unverified fields, or design questions that require user confirmation.
