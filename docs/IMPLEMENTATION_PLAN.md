# LANCER Frontend Implementation Checklist & Tracker

> **How to use this document:** Track each implementation task in order. Mark items `[x]` only after code is verified with `npm run lint`, `npm run build`, and cross-checked against [PRD.md](./PRD.md) and [DESIGN.md](./DESIGN.md). Do **not** guess missing Figma designs or backend endpoints—items marked **`[Needs Input]`** require confirmation before implementation.

---

## Status Overview

| Phase | Workstream | Status | Primary Reference |
| :---- | :---- | :---- | :---- |
| Phase 1 | Analytics Pages (from Figma) | `[x] Done` | Figma + [PRD.md](./PRD.md) Ch. 14 + [DESIGN.md](./DESIGN.md) |
| Phase 2 | Password Method & Password UX | `[ ] Not Started` | [PRD.md](./PRD.md) Ch. 4.1, 4.3 |
| Phase 3 | Metrics & Analytics Calculation Audit | `[ ] Not Started` | [PRD.md](./PRD.md) Ch. 14 |
| Phase 4 | Remaining Simple Fixes & Unfinished Items | `[ ] Not Started` | [ARCHITECTURE.md](./ARCHITECTURE.md) |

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

- [ ] **2.1 Confirm password policy & backend endpoints** `[Needs Input]`
  - Confirm exact password complexity rules (min length, uppercase, lowercase, number, special character) and visual appearance (inline checklist, strength bar, etc.).
  - Confirm backend API endpoints & payload shapes for:
    - Change password (authenticated user)
    - Forgot password / request reset
    - Reset password (token confirmation)
- [ ] **2.2 Build reusable Password Input & Rules UI component**
  - Create a shared password input component (e.g., `src/utils/components/PasswordInput.jsx`) with:
    - Consistent show/hide visibility toggle (`Eye` / `EyeOff`, accessible `aria-label`).
    - Optional live password criteria checklist & strength meter.
    - Consistent validation error styling matching [DESIGN.md](./DESIGN.md).
- [ ] **2.3 Update Sign Up password UX (`src/Components/New users/Signup.jsx`)**
  - Replace the basic `length < 6` check with the unified password rules/strength UI.
  - Clarify whether the beta `ADMIN_SECRET` check on lines 114–120 should remain or be removed/replaced.
  - Ensure confirm-password matching feedback is clear and real-time.
- [ ] **2.4 Update Sign In password UX (`src/Components/Platform Users/signin.jsx`)**
  - Add show/hide password toggle (`Eye`/`EyeOff`) to the password field (currently missing on lines 195–208).
  - Fix typo `"Forget password?"` → `"Forgot password?"` (line 226).
  - Wire `/forgot-password` (and reset-password screen if applicable) in `src/App.jsx` so the link no longer dead-ends.
- [ ] **2.5 Wire Change Password in Freelancer Security Settings (`src/Sections/Freelancer Side/Settings/Tabs/SecuritySettings.jsx`)**
  - Replace the stubbed `console.log(formData)` click handler (line 132) with full validation, unified password rules UI, loading/disabled state, toast feedback, and real backend API call via `useAxiosPrivate`.
- [ ] **2.6 Wire Change Password in Client Settings Security Tab (`src/Sections/Client Side/Settings/General.jsx`)**
  - Replace the `"This section is under construction"` placeholder for the `security` tab (lines 287–305) with the shared Change Password component/flow.
- [ ] **2.7 Verify Phase 2**
  - Test signup, signin, change password, and forgot/reset flows (validation errors, matching errors, toggle visibility, API error handling).
  - `npm run lint` and `npm run build` pass.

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
- [ ] **`src/Pages/DashboardClient/ProjectReport.jsx`**
  - Remove `calculateProgress()` (lines 101–119) which blends elapsed time and job progress `(timeProgress + jobProgress) / 2` and caps at `100%`.
  - Remove `projectTimeDiff()` (lines 141–162) which caps at `100%` and uses a `daysLeft <= 7` heuristic for `highRiskProjects` (replaces legacy 7-day rule with backend `health_state` per `PD-14-02`).
  - Remove local `calculateDueDate()` month addition (lines 95–99) in favor of backend `schedule.due_at`.
  - Verify portfolio totals (active/completed projects, allocated budget, risk/health distribution) come directly from backend precomputed counts and label budget as **Allocated budget**.
- [ ] **`src/Sections/Client Side/Projects/ProjectDashboard.jsx`**
  - Remove locale-dependent `toLocaleDateString().split('/')` date math (lines 121–133) and local `calculateDueDate()` (lines 149–153).
  - Remove fabricated budget formula (`employed_worker_info.length * 500 * job.duration` and `avgExpertise * 50 * job.duration`, lines 166–178) — display recorded backend budget only (PRD 14.5 & 14.12).
  - Replace local `calculateTaskCompletion()` / progress bars with backend task completion counts and edge-computed objective time bars.
- [ ] **`src/store/slices/dateformatterSlice.js` & `src/Sections/Client Side/Projects/Projects.jsx`**
  - Eliminate locale-breaking `toLocaleDateString().split('/')` date arithmetic in `dateformatterSlice.js` (lines 20–29).
  - Stop returning `progress: 0` when `completedCount === 0 && totalCount === 0` (should be `null` / Unavailable).
  - Separate **Task completion %** from **Objective time used %** on project overview cards (`Projects.jsx`).
  - Count distinct project members without double-counting a person in multiple teams (PRD 14.6).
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
- [ ] **`src/Sections/Jobs/FullJobsDashboard.jsx` & `src/Sections/Jobs/JobDashboard.jsx`**
  - Replace local `calculateDueDate()` (`durationWeeks * 7`, `FullJobsDashboard.jsx` line 42) with backend `schedule.due_at`.
  - Replace static `Math.floor(analytics['duration_progress_percent'])` bars with edge-computed live time bars from `schedule` (`start_at`, `due_at`, `completed_at`, `is_completed`, `server_now`), uncapped in label.
  - Address `// TODO: Correctly map through the jobs and dispatch individually` in `JobDashboard.jsx` line 169.
- [ ] **`src/Sections/Freelancer Side/DashboardView/DashboardView.jsx`**
  - Fix `calculateProgress()` (lines 203–207): checks `t.status === 'complete'` instead of canonical `'completed'`, and returns `0` when no tasks exist.
  - Fix `calculateDueDate()` (lines 209–218): adds raw `duration` as days instead of using backend `due_at`.
  - Separate personal task completion from project objective time bars (PRD 14.7).
- [ ] **3.3 Verify Phase 3**
  - Confirm backend response fields match `PRD.md` Section 14.11 (`schedule`, `health_state`, `health_reason`, `computed_at`, `task_status_counts`, `tasks_completed` vs `completed_tasks`, `tasks_late`, `average_cycle_time_hours`, `deliverable_review_sla_hours`, `submission_quality_rate`, `goal_summary`, `goal_analytics`). Flag any missing backend fields instead of fabricating values.
  - Verify edge cases: `null` values render as Unavailable (not `0`), `> 100%` time overrun displays true percentage, valid `0` counts render as `0`, and live clocks refresh without page reload.
  - `npm run lint` and `npm run build` pass.

---

## Phase 4 — Other Simple Unfinished Items & Codebase Cleanup

*Verified bugs, placeholder text, and unfinished wiring discovered during repository inspection.*

### 4.1 High-Impact Simple Fixes
- [ ] **Fix `Signup.jsx` auth storage key mismatch (`src/Components/New users/Signup.jsx` lines 148–150)**
  - Currently stores `access_token` and `refresh_token` directly in `localStorage`, while `ProtectedRoute.jsx` and `useAxiosPrivate.js` read `AUTHDATA.access_jwt` via `useAuth()` / `useGetAuth()`. Unify via `useAuth()`.
- [ ] **Fix undefined `clientSocket` crash in `src/Components/socket.js` (lines 413–425)**
  - `setupFileTransferHandlers` registers listeners on commented-out `clientSocket` instead of `socket`.
- [ ] **Remove hardcoded API `BASE_URL` in `src/Components/axios/axios.js`**
  - Read `import.meta.env.VITE_API_URL` (with consistent `/api/` suffix handling) instead of hardcoded Render URL, and fix `useAxiosPrivate.js` dependency `[refresh, getAuth.access_jwt]` + check `error?.response?.status ?? error?.status`.
- [ ] **Fix `DashboardNavbar.jsx` logout handler (`src/Pages/DashboardLancer/DashboardNavbar.jsx` lines 44–47)**
  - `handleLogout` currently only calls `navigate('/login')` without clearing auth/storage/Redux state or calling logout endpoint (compare with `Components/Platform Users/Logout.jsx`).
- [ ] **Fix `DashboardCL.jsx` avatar initials & semantic nav links (`src/Pages/DashboardClient/DashboardCL.jsx`)**
  - Line 44: `userName.split(',')` splits `firstname lastname` on a comma instead of space, breaking two-letter initials (and renders `"undefined undefined"` while loading).
  - Lines 168–175: replace clickable `<div>` sidebar items with semantic `<button>` or `<NavLink>`.
  - Line 224: notification bell button has no `onClick` handler wired to open notifications.
- [ ] **Fix `Projects.jsx` route param & hardcoded group chat ID (`src/Sections/Client Side/Projects/Projects.jsx`)**
  - Line 33: reads `sessionStorage.getItem('PROJECT_ID')` instead of `useParams().id` (breaks direct URL visits/refreshes on `/client-dashboard/projects/:id`).
  - Line 46: hardcoded `const recipientId = \`group_chat_${id}_${5}\`` — replace hardcoded `5` with real backend team/group identifier.
- [ ] **Fix `TableComponent.jsx` mock score & CSS typo (`src/utils/table/TableComponent.jsx`)**
  - Line 77: remove hardcoded `<span>95/100</span>` placeholder.
  - Line 68: fix typo `broder` → `border` and broken condition `taskMetaData !== 'in_progress'` (compares object instead of `taskMetaData.status`).

### 4.2 Unfinished Placeholders & UI Polish
- [ ] **Fix `General.jsx` profile form field mismatch & real save (`src/Sections/Client Side/Settings/General.jsx`)**
  - `formData.fullname` (line 13, 184) vs `fullName` (line 23, 183) mismatch prevents populating/editing Full Name.
  - Replace simulated `setTimeout` + `alert()` in `handleSave` (lines 45–55) with real profile update API call + `react-toastify`.
  - Wire or cleanly gate remaining `"under construction"` tabs (`notifications`, `billing`, `preferences`, `account`).
- [ ] **Update `TaskManagement.jsx` status badges to all 6 canonical PRD Task states (`src/Sections/Client Side/Projects/TaskManagement.jsx`)**
  - Currently only maps `completed`, `in_progress`, `pending`, default `Not Started`. Add canonical `to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned` badges.
- [ ] **Remove hardcoded mock rows & placeholder text**
  - `src/Sections/Freelancer Side/DashboardView/DashboardView.jsx` (lines 170–189): remove/replace mock project rows (`"Mobile App Beta Test"`, `"API Documentation Review"`, `"E-commerce Opertions"`).
  - `src/Sections/Client Side/Projects/ProjectDashboard.jsx` (lines 68–70): remove developer placeholder text `"Using actual chart library in production"` in `EmptyProjectsState`.
  - `src/Sections/Jobs/MessagesLevel.jsx` (line 430): replace mock channel banner when real-time channel is wired.
- [ ] **Fix minor CSS & Redux hygiene**
  - `src/index.css` line 112: define `--paragraph-color` in `:root` or remove unused `.text-paragraph` utility.
  - `src/store/slices/messengerSlice.js` line 7: fix JS bitwise expression `type: 'ai' | 'human'` (evaluates to `0` in JS) and consider moving `socket.emit` side effects out of reducer.
  - `src/Components/New users/Signup.jsx` & `signin.jsx`: confirm whether `handleGoogleSignIn` stub (`console.log`) should be wired to OAuth or hidden until supported.
  - `.gitignore` line 33: confirm whether to remove `Docs/` so `docs/` is tracked in Git.

---

## Completion Log

| Date | Phase / Item | Summary of Change | Verified (`lint` / `build`) |
| :---- | :---- | :---- | :---- |
| 2026-12-08 | Phase 1 (Analytics Pages) + Phase 3 (Analytics Tabs & Shared Engine) | Implemented all 3 Figma analytics screens (`OrgProjectLeadAnalytics`, `TeamLeadAnalytics`, `WorkerAnalytics`), `RoleBasedAnalytics`, `AnalyticsShared`, and `src/utils/analytics/metrics.js`; wired into `Projects` and `FullJobsDashboard`. | ESLint (0 err / 0 warn), `npm run build` passed |
