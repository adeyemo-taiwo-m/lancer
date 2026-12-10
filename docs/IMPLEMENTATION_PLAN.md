# LANCER Frontend Implementation Checklist & Tracker

> **How to use this document:** Track each implementation task in order. Mark items `[x]` only after code is verified with `npm run lint`, `npm run build`, and cross-checked against [PRD.md](./PRD.md) and [DESIGN.md](./DESIGN.md). Do **not** guess missing Figma designs or backend endpoints—items marked **`[Needs Input]`** require confirmation before implementation.

---

## Status Overview

| Phase | Workstream | Status | Primary Reference |
| :---- | :---- | :---- | :---- |
| Phase 1 | Analytics Pages (from Figma) | `[x] Done` | Figma + [PRD.md](./PRD.md) Ch. 14 + [DESIGN.md](./DESIGN.md) |
| Phase 2 | Password Method & Password UX | `[~] Change Password Wired` (Awaiting forgot/reset API endpoints) | [PRD.md](./PRD.md) Ch. 4.1, 4.3 |
| Phase 3 | Metrics & Analytics Calculation Audit | `[x] Done` | [PRD.md](./PRD.md) Ch. 14 + [METRICS_FORMULAS.md](./METRICS_FORMULAS.md) |
| Phase 4 | Remaining Simple Fixes & Unfinished Items | `[x] Done` | [ARCHITECTURE.md](./ARCHITECTURE.md) |

---

## Phase 1 — Analytics Pages (Designs on Figma)

*Currently, analytics exist only as partial embedded tabs (`src/Sections/Client Side/Projects/Analytics.jsx`, `Analytics/TaskAnalytics.jsx`, `Analytics/TeamsAnalytics.jsx`, `Analytics/MilestoneAnalytics.jsx`, and `src/Sections/Jobs/Analytics.jsx`) and have not yet been rebuilt to match the new Figma designs or PRD Chapter 14 audience views.*

- [x] **1.1 Gather Figma specs & backend analytics payloads**
  - Reviewed all 3 Figma analytics screens (Org Admin / Project Lead, Team Lead, Worker) and mapped every field to PRD Section 14.11 compatibility keys with explicit `null` → `Unavailable` handling.
- [x] **1.2 Build / rebuild Analytics page views & chart components**
  - Built shared PRD Chapter 14 engine (`src/utils/analytics/metrics.js`) and UI primitives (`src/Components/Analytics/AnalyticsShared.jsx`).
  - Built Screen 1 (`OrgProjectLeadAnalytics.jsx`), Screen 2 (`TeamLeadAnalytics.jsx`), and Screen 3 (`WorkerAnalytics.jsx`) plus audience router (`RoleBasedAnalytics.jsx`).
- [x] **1.3 Wire routes, navigation & audience scoping**
  - Wired into `src/Sections/Client Side/Projects/Analytics.jsx` (`Projects.jsx`) and `src/Sections/Jobs/Analytics.jsx` (`FullJobsDashboard.jsx`) with `useParams().id` fallback and lookback period query support (`period_days` / `all_time=true`).
- [x] **1.4 Verify Phase 1**
  - ESLint passes with 0 errors and 0 warnings across all analytics files; `npm run build` succeeds.

---

## Phase 2 — Password Method & Password UX

*Standardize how passwords look, validate, toggle visibility, submit, and reset/change across all authentication and settings screens.*

- [x] **2.1 Confirm password policy** (`>= 8` chars, `15+` recommended, `128` max supporting 64+ passphrases, uppercase, lowercase, number, special char, common-weak check)
  - [ ] Confirm backend API endpoints & payload shapes `[Needs Input]` for Change Password (authenticated) and Forgot/Reset Password.
- [x] **2.2 Build reusable Password Input & Rules UI component**
  - Created `src/utils/passwordValidation.js` and `src/utils/components/PasswordInput.jsx` with Show/Hide toggle, 4-segment strength bar, 15+ char tip, common-weak warning, and live 5-item checklist.
- [x] **2.3 Update Sign Up password UX (`src/Components/New users/Signup.jsx`)**
  - Replaced legacy `length < 6` and silent `ADMIN_SECRET` check with `PasswordInput` ("Create password" + live checklist & strength meter) and `validateNewPassword` / `validateConfirmPassword`.
- [x] **2.4 Update Sign In password UX (`src/Components/Platform Users/signin.jsx`)**
  - Upgraded password field to `PasswordInput` (adds Show/Hide toggle) and fixed `"Forget password?"` → `"Forgot password?"`.
  - [ ] Wire `/forgot-password` & reset-password routes once backend endpoints are provided `[Needs Input]`.
- [x] **2.5 Wire Change Password UI & validation in Freelancer Security Settings (`src/Sections/Freelancer Side/Settings/Tabs/SecuritySettings.jsx`)**
  - Replaced `console.log(formData)` stub with shared `ChangePasswordSection` (ready to connect `onSubmitPassword` once backend endpoint is confirmed).
- [x] **2.6 Wire Change Password UI & validation in Client Settings Security Tab (`src/Sections/Client Side/Settings/General.jsx`)**
  - Replaced `"This section is under construction"` placeholder on `security` tab with shared `ChangePasswordSection`.
- [x] **2.7 Verify Phase 2**
  - ESLint verified and `npm run build` passed.

---

## Phase 3 — Full Audit & Fix of All Metrics Calculations (PRD Chapter 14)

*Every calculation MUST strictly follow [PRD.md](./PRD.md) Chapter 14 (`PD-14-01`, `PD-14-02`, and Sections 14.1–14.12).*

### 3.1 Create Shared Chapter 14 Utility Module
- [x] **Build shared edge-computation & formatting utilities** (`src/utils/analytics/metrics.js` — `computeObjectiveTimeBar`, `useLiveServerClock`, `computeRelativeDeadline`, `computeRelativeActivity`, `extractTaskDistribution`, `resolveAnalyticsAudience`, `formatPercent`, `formatHours`).
  - **Objective Time Bar (`PD-14-01`):**
    - `timeUsedPercent = max(0, endingTime - start_at) / (due_at - start_at) * 100`
    - `endingTime = completed_at` when `is_completed === true`, else server-synchronized `now` (offset from backend `server_now`).
    - Return `null` (Unavailable) when `start_at`, `due_at`, or `completed_at` (when completed) is missing/invalid, or when `due_at <= start_at`.
    - **Never cap numeric label at `100%`** (e.g., `120%` fills track to `100%` width and labels `120%`).
    - Tick/refresh live clocks on an interval so values update as time passes (PRD 14.10).
  - **Live Relative Clocks (PRD 14.10):** Time until deadline, overdue duration, task elapsed time, pending review age, relative last activity—using `server_now` offset.
  - **Null / Unavailable Formatter:** Explicitly render `null`/`undefined` averages, rates, schedules, and health states as `Unavailable` (or `—`), **never `0` or `0%`**, while preserving valid `0` counts and valid `0`-hour observations.
  - **No client-side month approximations:** Never substitute 30 days for a month or calculate calendar deadlines locally when backend `schedule.due_at` is supplied (PRD 14.3).

### 3.2 Audit & Fix Every Screen Containing Metric Calculations
- [x] **`src/Pages/DashboardClient/ProjectReport.jsx`** (renamed `"Budget Spent"` → `"Allocated Budget"`, replaced blended/capped progress & 7-day risk heuristic with live edge-computed `computeObjectiveTimeBar`, backend `health_state`, and `computeRelativeDeadline`).
- [x] **`src/Sections/Client Side/Projects/ProjectDashboard.jsx`** (removed locale-broken `.split('/')` dates, fabricated `$500` budgets, client-side `isAtRisk`, and `project.jobs[index]` member bug; wired `deduplicateMembers`, `computeTaskCompletion`, `resolveSchedule`, `formatCurrency`, and live `computeRelativeActivity`).
- [x] **`src/store/slices/dateformatterSlice.js` & `src/Sections/Client Side/Projects/Projects.jsx`** (removed locale-broken `.split('/')`, stopped coercing `0/0` to `0%`, deduplicated members, separated Task Completion from live elapsed Time Used, removed hardcoded `'1 hour ago'` timestamps).
- [x] **`src/Sections/Client Side/Projects/Analytics.jsx`, `TaskAnalytics.jsx`, `TeamsAnalytics.jsx`, `MilestoneAnalytics.jsx`** (replaced legacy buggy analytics tab with PRD Chapter 14 `OrgProjectLeadAnalytics` / `RoleBasedAnalytics` — no more `on-track` counted as completed, no more count rendered as `%`, no more hardcoded `42`).
  - Fix `Analytics.jsx` line 33: references undefined `milestone.init_date` (from numeric state `milestone = 0`).
  - Fix `Analytics.jsx` lines 37–41: counts `milestone.analytics.status === 'on-track'` as milestone completion — **on-track is NOT completed** (PRD 14.6 & 14.12). Count explicitly achieved/completed milestones ÷ total milestones.
  - Fix `TeamsAnalytics.jsx`:
    - Lines 19 & 38 display `team.completed` (a task **count**) as `{team.completed}%` and bar width `${team.completed}%` — a count is NOT a percentage (PRD 14.12).
    - Line 33 hardcodes `<h4>42</h4>` next to `team.status` — replace with actual backend metric.
    - Ensure worker/team comparisons show each team/worker's own population and never repeat team totals as every worker's personal result (PRD 14.6).
  - Fix `TaskAnalytics.jsx` line 14: hardcodes `"on track"` next to `{taskPercentage}%` — display backend `health_state` (and keep task completion distinct from objective time bar).
  - Fix `MilestoneAnalytics.jsx`: passes string array `['Milestone', 'Due Date', 'Progress', 'Status']` to `TableComponent` which expects `{ columnLabel, render, id }` objects.
- [x] **`src/Sections/Jobs/Analytics.jsx`** (replaced hardcoded `totalHours: 160`, `+12%`, broken ternary, and placeholder chart boxes with PRD Chapter 14 `WorkerAnalytics` / `TeamLeadAnalytics` via `RoleBasedAnalytics`).
  - Fix line 44: `job.tasks.length === 0 ? 0 : (job.analytics.tasks_completed / job.tasks.length) * 100` — do not coerce `0/0` to `0`, and do not mix period `tasks_completed` with current `job.tasks.length` (PRD 14.11).
  - Remove hardcoded `totalHours: 160` and `hoursIncrease: '+12%'` (lines 50–51) and rename **"Hours Utilized"** (line 90) to **Task turnaround hours** fed from backend `avg_cycle_time_hours` / `average_cycle_time_hours` with `null` → Unavailable (PRD 14.8 & 14.12).
  - Fix broken ternary on line 83: `metrics.completedTasks || metrics.completedTasks === 0 ? "0" : ...` currently renders `"0"` for ANY non-zero value!
- [x] **`src/Sections/Jobs/FullJobsDashboard.jsx` & `src/Sections/Jobs/JobDashboard.jsx`** (fixed `"Completion Rate"` vs `duration_progress_percent` mismatch, fixed `Date.now() + completion_time` moving deadline bug, removed fabricated `$500` budgets & fake `5%` progress, fixed `TODO` loop bug, wired live `computeObjectiveTimeBar`).
- [x] **`src/Sections/Freelancer Side/DashboardView/DashboardView.jsx` & `src/Sections/Jobs/TaskManager.jsx`** (canonical `'completed'` status, `null` → `Unavailable` on empty tasks, `resolveSchedule`, `computeTaskDeadline`, and live `computeRelativeActivity`).
- [x] **3.3 Verify Phase 3 & PM Formulas Document**
  - Created [docs/METRICS_FORMULAS.md](./METRICS_FORMULAS.md) for PM sign-off.
  - Verified all formulas via Node test suite, ESLint, and `npm run build`.

---

## Phase 4 — Other Simple Unfinished Items & Codebase Cleanup

*Verified bugs, placeholder text, and unfinished wiring discovered during repository inspection.*

### 4.1 High-Impact Simple Fixes
- [x] **Fix `Signup.jsx` auth storage key mismatch (`src/Components/New users/Signup.jsx`)**
  - Unified auth persistence via `useAuth()` (`AUTHDATA.access_jwt` / `refresh_jwt`) while keeping legacy keys for onboarding compatibility.
- [x] **Fix undefined `clientSocket` crash in `src/Components/socket.js`**
  - Added `if (!socket) return;` guard and switched `clientSocket.on(...)` listeners to `socket.on(...)`.
- [x] **Remove hardcoded API `BASE_URL` in `src/Components/axios/axios.js` & fix `useAxiosPrivate.js`**
  - Derived `BASE_URL` cleanly from `import.meta.env.VITE_API_URL` (with Render fallback); fixed `useAxiosPrivate` status lookup (`error?.response?.status ?? error?.status`) and effect dependency array.
- [x] **Fix `DashboardNavbar.jsx` & `Logout.jsx` logout cleanup (`src/Pages/DashboardLancer/DashboardNavbar.jsx`, `src/Components/Platform Users/Logout.jsx`)**
  - Both logout handlers now disconnect Socket.IO, dispatch `clearAuthData()` + `clearUserData()`, clear `localStorage` & `sessionStorage`, and navigate to `/login` with `{ replace: true }`.
- [x] **Fix `DashboardCL.jsx` avatar initials, semantic nav links & notification bell (`src/Pages/DashboardClient/DashboardCL.jsx`, `src/App.jsx`)**
  - Replaced `.split(',')` initials with shared `getInitials`, converted clickable `<div>` sidebar items to semantic `<button>` elements, wired notification bell & profile menu, and registered nested `notifications` & `profile` routes in `src/App.jsx`.
- [x] **Fix `Projects.jsx` route param & hardcoded group chat ID (`src/Sections/Client Side/Projects/Projects.jsx`)**
  - Uses `useParams().id` with `sessionStorage` fallback and resolves `group_chat_${id}_${chatOwnerId}` dynamically (guarded when unavailable) instead of hardcoded `_5`.
- [x] **Fix `TableComponent.jsx` mock score & CSS typo (`src/utils/table/TableComponent.jsx`)**
  - Removed hardcoded `95/100` score (renders `taskMetaData.score ?? '--'`), fixed `broder` → `border`, and mapped dot status colors across all 6 canonical PRD Task states.

### 4.2 Unfinished Placeholders & UI Polish
- [x] **Fix `General.jsx` profile form field mismatch & real save (`src/Sections/Client Side/Settings/General.jsx`, `src/Components/Security/ChangePasswordSection.jsx`)**
  - Fixed `formData.fullname` → `formData.fullName` mismatch and auto-populated profile fields from `GET /api/profile_setup`.
  - Replaced simulated `setTimeout` + `alert()` in `handleSave` with real `PUT /api/profile_setup` + `react-toastify`.
  - Wired `ChangePasswordSection` to `POST /api/change_password` (`{ old_password, new_password }`) for both Client and Freelancer Security settings.
  - Cleanly gated upcoming tabs (`notifications`, `billing`, `preferences`, `account`) with `"Coming Soon"` badges.
- [x] **Update `TaskManagement.jsx` status badges to all 6 canonical PRD Task states (`src/Sections/Client Side/Projects/TaskManagement.jsx`)**
  - Mapped all 6 canonical PRD states (`to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned`) and wired unified `GET/POST /api/projects/{id}/items`.
- [x] **Remove hardcoded mock rows & placeholder text**
  - `src/Sections/Freelancer Side/DashboardView/DashboardView.jsx`: removed hardcoded `sampleProjects` mock rows and wired `GET /api/projects/summary_cards`, `GET /api/dashboard`, and `GET /api/notifications`.
  - `src/Sections/Client Side/Projects/ProjectDashboard.jsx` & `src/Pages/DashboardClient/ProjectReport.jsx`: replaced `"Using actual chart library in production"` placeholder copy with user-facing empty states.
  - `src/Sections/Jobs/MessagesLevel.jsx`: replaced mock channel banner text with clean workspace channel copy.
- [x] **Fix minor CSS & Redux hygiene**
  - `src/index.css`: defined `--paragraph-color: #4B5563` in `:root`.
  - `src/store/slices/messengerSlice.js`: fixed bitwise expression `type: 'ai' | 'human'` → `type: 'human'` and added null-safe `socket` guard.
  - `src/Components/New users/Signup.jsx` & `signin.jsx`: removed `console.log` OAuth stubs and cleanly gated Google sign-in buttons as disabled `(Coming soon)`.
  - `.gitignore`: verified `Docs/` exclusion is already absent and `docs/` is tracked in Git.

---

## Completion Log

| Date | Phase / Item | Summary of Change | Verified (`lint` / `build`) |
| :---- | :---- | :---- | :---- |
| 2026-12-08 | Phase 1 (Analytics Pages) + Phase 3 (Analytics Tabs & Shared Engine) | Implemented all 3 Figma analytics screens (`OrgProjectLeadAnalytics`, `TeamLeadAnalytics`, `WorkerAnalytics`), `RoleBasedAnalytics`, `AnalyticsShared`, and `src/utils/analytics/metrics.js`; wired into `Projects` and `FullJobsDashboard`. | ESLint (0 err / 0 warn), `npm run build` passed |
| 2026-12-09 | Phase 2 (Password Method & Password UX) | Built `passwordValidation.js`, `PasswordInput.jsx`, and `ChangePasswordSection.jsx`; updated `Signup.jsx`, `signin.jsx`, `SecuritySettings.jsx`, and `General.jsx` Security tab. | ESLint + `npm run build` passed |
| 2026-12-09 | Phase 3 (Complete Metrics Calculation Audit & PM Formulas Doc) | Extended `metrics.js`; refactored `ProjectReport`, `ProjectDashboard`, `dateformatterSlice`, `Projects`, `FullJobsDashboard`, `JobDashboard`, `DashboardView`, `TaskManager`; added `docs/METRICS_FORMULAS.md`. | Node formula checks, ESLint + `npm run build` passed |
| 2026-12-09 | Phase 4.1 (High-Impact Simple Fixes) | Fixed `Signup.jsx` `AUTHDATA` sync, `socket.js` `clientSocket` bug, `axios.js` env URL, `useAxiosPrivate.js` interceptors, `Logout.jsx`/`DashboardNavbar.jsx` full teardown, `DashboardCL.jsx` initials/nav/notifications + `App.jsx` routes, `Projects.jsx` group chat ID, and `TableComponent.jsx` score/status. | ESLint + `npm run build` passed |
| 2026-12-10 | Backend OpenAPI v2 Alignment + Analytics Key Fixes | Migrated deprecated `/api/projects`, `/api/profile`, `/api/employees/*`, `/api/files`, `/api/task` calls to OpenAPI v2 endpoints (`/api/dashboard`, `/api/projects/summary_cards`, `/api/projects/:id/{overview,items,teams}`, `/api/profile_setup`, `/api/employee`, `/api/documents`, `/api/analytics`), stabilized axios interceptors, and mapped `project_header`, `deliverable_review_status`, `teams_breakdown`, `milestone_analytics`, and `dependency_blocked_count`. | ESLint + `npm run build` passed |
| 2026-12-10 | Phase 4.2 (Placeholders, Real Save & Hygiene) | Wired real `PUT /api/profile_setup` & `POST /api/change_password` in Settings, gated upcoming tabs, removed mock rows & developer placeholder copy (`DashboardView`, `ProjectDashboard`, `ProjectReport`, `MessagesLevel`), defined `--paragraph-color`, fixed `messengerSlice` bitwise `type` bug, and gated Google OAuth stubs. | ESLint + `npm run build` passed |
