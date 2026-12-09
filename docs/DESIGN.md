# LANCER Frontend Design System & UI Specification

> **Verification rule:** Every token, font, utility class, and component pattern below is verified directly from the current codebase (`index.html`, `src/index.css`, and JSX components) or mandated by [PRD.md](./PRD.md). Anything not yet specified in the repository is explicitly listed in Section 8 rather than guessed.

---

## 1. Typography

Loaded in `index.html` via Google Fonts and configured in `src/index.css`:

| Role / Class | CSS Variable | Font Family | Current Usage in Repo |
| :---- | :---- | :---- | :---- |
| Default body & dashboard UI (`.third-font`) | `--third-font` | `'Funnel Display', sans-serif` | Applied on `body` and dashboard shells (`DashboardCL.jsx`, `DashboardFr.jsx`, `Projects.jsx`, `signin.jsx`). |
| Display / Headings (`.basic-font`) | `--basic-font` | `'Sora', sans-serif` | Marketing & accent headings where `.basic-font` is applied. |
| Secondary / UI Body (`.new-font`) | `--sub-font` | `'Inter', sans-serif` | Secondary UI copy where `.new-font` is applied. |
| Icon Fonts | — | `Material Symbols` (loaded in `index.html`), plus `lucide-react` (primary app icons) and `react-icons`. | Dashboard & workspace navigation predominantly use `lucide-react` (`size={18}` to `size={22}`). |

---

## 2. Color Tokens (Verified from `src/index.css`)

### Brand & Surface CSS Variables (`:root`)

| Token | Hex Value | Purpose / Custom Utility |
| :---- | :---- | :---- |
| `--primary-color` | `#0C0950` | Deep brand navy (`--updated-background`, `.bg-updated`) |
| `--color-one` | `#2255d7` | Primary interactive blue (`.bg-primary`, `.bg-cta`, `.bg-progress`, `.text-light`) |
| `--call-to-action` | `#2563EB` | CTA blue (`.text-cta`) |
| `--call-to-action-hover` | `#1447e6` | CTA hover state (`.bg-cta-hover`) |
| `--accent-1` | `#3A8DFF` | Accent sky blue (`.bg-accent1`) |
| `--accent-2` | `#A7A3FF` | Accent lavender (`.bg-accent2`) |
| `--color-three` | `#bed2f4` | Light blue tint |
| `--color-four` | `#809fde` | Muted blue |
| `--background-light` | `#F4F6FB` | Light page surface (`.bg-light`) |
| `--color-five` | `#F3F4F6` | Neutral light surface / chat messages (`.bg-messages`) |
| `--text-light` | `#FFFFFF` | White text/surface (`.text-white`) |

### Text & Neutral Tokens

| Token | Hex Value | Utility / Usage |
| :---- | :---- | :---- |
| `--color-texts` | `#111827` | Primary dark text (`.text-dark`) |
| `--color-two` | `#151b25` | Primary heading text (`.text-primary`) |
| `--text-dark` | `#1E1E2F` | Dark surface (`.bg-dark`) |
| `--dashboard-text` | `#1F2937` | Dashboard primary text (`.text-dashboard`) |
| `--jobs-cor` | `#343744` | Jobs text (`.text-jobs`) |
| `--sub-text` | `#374151` | Secondary body text (`.sub-text`) |
| `--color-a` | `#4B5563` | Muted secondary text (`.text-secondary`) |
| `--color-seven` | `#6B7280` | Supporting / helper text |
| `--color-six` | `#9CA3AF` | Timestamps & metadata (`.text-time`) |
| `--color-c` | `#E5E7EB` | Default border color (`border-gray-200`) |

### Card, Status & Tint Tokens

| Token | Hex Value | Usage |
| :---- | :---- | :---- |
| `--color-b` | `#16A34A` | Success / positive green |
| `--color-d` | `#DBEAFE` | Info / blue pill background |
| `--color-e` | `#DCFCE7` | Success / green pill background |
| `--color-f` | `#E0E7FF` | Indigo tint surface |
| Inline badge hexes seen in `Projects.jsx` | `#F3E8FF` / `#9333EA` | Purple "In Progress" pill |
| Inline badge hexes seen in `Projects.jsx` | `#DBEAFE` / `#2255D7` | Blue metric pill |
| Inline badge hexes seen in `Projects.jsx` | `#DCFCE7` / `#166534` | Green "Active" pill |

> **CSS Bug Note:** `src/index.css` defines `.text-paragraph { color: var(--paragraph-color); }`, but `--paragraph-color` is not defined in `:root`. Do not rely on `.text-paragraph` until defined.

---

## 3. Layout Shells & Responsive Breakpoints

### Authenticated Dashboard Shells
- **Client / Workspace Shell** (`src/Pages/DashboardClient/DashboardCL.jsx`):
  - Full-viewport flex layout (`flex w-full h-screen overflow-hidden bg-white third-font`).
  - Collapsible left sidebar (`w-64` open, `w-0` collapsed; `border-r border-gray-200 bg-white`), mobile overlay drawer below `768px` (`window.innerWidth < 768`).
  - Top bar (`py-3 px-4 border-b border-gray-200 bg-white`) with sidebar toggle, search input (`max-w-md`), notification bell with unread indicator dot, and user avatar dropdown (`w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-blue-500`).
  - Active nav item styling: `bg-blue-50 text-blue-700`; inactive: `text-gray-700 hover:bg-gray-50`.
  - Logout action pinned to bottom of sidebar: `text-red-600 hover:bg-red-50`.
- **Freelancer Shell** (`src/Pages/DashboardLancer/DashboardFr.jsx` + `DashboardNavbar.jsx`):
  - Sticky top navbar (`bg-white border-b border-gray-200`) containing brand logo, sidebar toggle, search bar (`bg-gray-50 border-gray-200`), notifications, and profile dropdown.
  - Below navbar: collapsible `w-64` left sidebar + scrollable main content area (`bg-gray-50`).
- **Public Marketing Navbar** (`src/Components/Navbar/Navbar.jsx`):
  - Sticky `h-[100px]` white header with shadow and primary CTA button (`bg-[#2255D7] hover:bg-[#1447e6] rounded-md`).

---

## 4. Verified Component Primitives & Patterns

| Pattern | Source File | Verified Visual Conventions |
| :---- | :---- | :---- |
| Metric / KPI Cards | `Projects.jsx`, `Analytics.jsx` | `bg-white rounded-2xl shadow-sm p-6` (or `bg-[#F9FAFB] p-4 rounded-lg` inside analytics sub-panels); label in `text-sm font-medium text-gray-500`, primary value in `text-3xl font-bold text-gray-900`, rounded-full pill tag (`px-3 py-1 text-xs font-medium rounded-full`). |
| Progress / Time Bars | `Projects.jsx`, `TaskAnalytics.jsx` | Track: `w-full bg-gray-200 rounded-full h-2`; fill: `bg-blue-600 h-2 rounded-full transition-all duration-500`. (See Section 5 for mandatory PRD Chapter 14 semantics.) |
| Modal Dialog | `src/utils/modal/modal.jsx` | Backdrop `bg-[#00000066] fixed inset-0 z-50`; panel `max-w-[600px] w-full bg-white rounded-xl py-6`; header & footer separated by `border-gray-200`; primary action button `bg-blue-600 text-white rounded-lg px-4 py-2`; cancel button `bg-white text-gray-700`. |
| Data Table | `src/utils/table/TableComponent.jsx` | Header `bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500`; rows `hover:bg-gray-50`; optional expandable detail panel (`rounded-xl border border-gray-200 bg-white p-6`). |
| Pagination | `src/utils/components/pagination.jsx` | `text-xs text-gray-500` bar with page size selector (`10`, `20`, `30`) and prev/next buttons (`bg-blue-500 text-white rounded-lg`). |
| Dynamic Agent Forms | `src/utils/components/dynamicFormCard.jsx` | Schema-driven form card (`border: 1px solid #e5e7eb`, `borderRadius: 12px`, header/footer `#fff`, body `#f9fafb`) supporting `text`, `textarea`, `single_select`, `multi_select`, `number`, and `boolean` fields with inline validation errors (`#ef4444`). |
| Auth Screens | `src/Components/Platform Users/signin.jsx` | Centered split-card layout on `bg-[#F9FAFB] min-h-screen`, white card `rounded-lg shadow-lg`, circular brand badge (`#2255D7`), red inline alert box for API errors (`bg-red-100 border-red-400 text-red-700`). |
| Loading States | `src/App.jsx`, `Projects.jsx` | Circular CSS spinner (`border-blue-500 border-t-transparent rounded-full animate-spin`). |
| Toast Feedback | `src/App.jsx`, `usePost.js` | `react-toastify` `ToastContainer` (`position="top-right"`, `autoClose={3000}`, `newestOnTop`). |

### Status Badges (Current vs. PRD Canonical States)
- `TaskManagement.jsx` currently styles pill badges with leading `lucide-react` icons (`size={14}`):
  - `completed` → `bg-green-100 text-green-700` (`CheckCircle`)
  - `in_progress` → `bg-blue-100 text-blue-700` (`Clock`)
  - `pending` → `bg-orange-100 text-orange-700` (`AlertCircle`)
  - default (`Not Started`) → `bg-gray-100 text-gray-700` (`Clock`)
- **PRD Requirement (Chapters 8 & 14):** Task UI MUST represent all six canonical states: `to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned` (plus `archived` where historical views apply), and Objective Health UI MUST represent `on-track`, `at-risk`, `overdue`, `completed`, and `unavailable` (`null`).

---

## 5. PRD-Mandated UI & UX Governance Rules

These UI rules come directly from [PRD.md](./PRD.md) and override any illustrative mockups or legacy frontend labels:

1. **Visibility Never Implies Action Controls (Chapters 1, 6, 8, 9, 10):**
   - Never rely on hiding a button as security, and never render mutation controls (edit, assign, claim, review, delete, copy-to-library, change permissions) unless the user's current position and resource state allow them.
   - Organization Oversight mode for non-leading Organization Administrators MUST be strictly read-only (overview, project milestones, member list only; no Team Goals, no item details, no team chat, no write actions).
   - Project Leads see Team Goals nested beneath parent Project Milestones as **read-only**; Team Goal creation/editing/deletion and task-to-goal attachment controls belong strictly to the active Team Lead.
2. **Analytics, Time Bars & Null Semantics (Chapter 14):**
   - **Time bars** on Projects, Milestones, and Goals MUST represent **elapsed allocated time** (edge-computed from backend `schedule`), NEVER task completion.
   - **Overrun display:** The visual progress fill may clamp at `100%` track width, **but the numeric label MUST show the true percentage or overrun** (e.g., `120%`, never capped at `100%`).
   - **Null = Unavailable:** When any average, rate, schedule, or health state is `null`, display an explicit **Unavailable** state (e.g., `"Unavailable"` or `"—"` with reason where supplied) — **NEVER coerce `null` to `0` or `0%`**.
   - **Mandatory Terminology:**
     - Use **Task turnaround hours** instead of "hours worked" or active labor.
     - Use **Allocated budget** — never expenditure, burn, or financial return.
     - Label combined Task + Independent Entry metrics explicitly as **All-work completion** (never substitute for Task completion).
     - Never present an "on-track" milestone as "completed", a current status distribution as "velocity", or team totals as individual worker totals.
   - **Live Refresh:** Edge-computed live clocks (time used, time until deadline, overdue duration, task elapsed time, pending review age, relative last activity) MUST tick/refresh over time using backend `server_now` reference, not only on unrelated re-renders.
3. **Documents & Completed Work (Chapter 9):**
   - Enforce the **1 GB** single-file upload boundary client-side before upload (backend enforces authoritatively).
   - Represent **Completed Work** as a derived virtual collection inside a project, not a mutable physical folder.
   - Never expose raw private storage locations on download failure; show a safe error message.
   - Offer "Copy conversation document to library" only for destinations authorized for the user's current role in that conversation scope (PRD Section 9.9).
4. **Conversations & Notifications (Chapter 10):**
   - Messages are permanent history: do **not** offer edit or delete controls to ordinary participants.
   - Do **not** render work-item management controls inside Workspace messaging or Project/Team group chats; item activity cards belong only in authorized direct conversations between worker/author and responsible lead/reviewer.
   - Restrict interrupting pop-up alerts to permitted urgent direct-personal notifications; all other notifications remain in the personal inbox.
5. **Agent Interactions & Approvals (Chapters 11 & 12):**
   - Clearly distinguish **Parameter Assent** (conversation participant confirming/editing proposed tool parameters) from **Permission Approval** (responsible lead approving a `request`-gated tool call).
   - Distinguish **one-time approval** from **permanent tool allowance** (only offer permanent allowance when `"allowed"` is in the scope's available choices and the user has permission-administration authority).
   - Separate **Available Choices** from **Current Selection** in permission settings UI (`PD-12-01`).
6. **External Service Extensions (Chapter 13):**
   - Completion guidance/warnings from integrations MUST be presented as **advisory only** (`PD-13-03`) — never block or prevent the worker from proceeding on the basis of heuristic readiness warnings.

---

## 6. Motion & Elevation

- **Motion:** `framer-motion` is installed (`^12.11.0`); CSS transitions commonly use `transition-all duration-200` / `duration-300` / `duration-500`. `src/index.css` defines a marquee keyframe `linearFlow` (`.flow`, paused on hover).
- **Shadows:** Standard Tailwind `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-2xl`, plus custom filter utilities `.img-shadow` and `.img-shadow2` in `src/index.css`.

---

## 7. Accessibility & Consistency Guardrails

- Avoid inline `style={{ ... }}` objects when Tailwind utility classes or CSS tokens from `src/index.css` can be used (note: legacy components like `dynamicFormCard.jsx` use inline styles; prefer Tailwind + CSS tokens for new components).
- Ensure interactive elements use semantic `<button>` or `<NavLink>` elements (note: `DashboardCL.jsx` currently uses clickable `<div>` items for sidebar links — prefer `<button>` or `<NavLink>` in new/refactored UI).

---

## 8. Design Details Not Yet Defined in Repo (Clarification Recommended)

The following items are **not specified** in the codebase or PRD and MUST NOT be guessed:

1. **Authoritative Figma / Design File Reference:** No Figma URL or exported design token JSON exists in this repo.
2. **Dark Mode Token Specification:** `ThemeOption.jsx` renders a visual preview using `#111827` and `#1F2937`, but no dark-mode CSS variable theme or toggle wiring exists in `src/index.css`.
3. **Final Badge Color Mapping for New Canonical States:** Exact colors/icons for the PRD states not yet styled in `TaskManagement.jsx` (`blocked`, `submitted`, `returned`, `archived`, and objective health `at-risk`, `overdue`, `unavailable`).
4. **Canonical Font Hierarchy:** `src/index.css` defines three font families (`Funnel Display`, `Sora`, `Inter`) with `Funnel Display` on `body`. Confirm whether `Funnel Display` should remain the default body font for dense data/analytics tables or if `Inter` should be used for UI body/tables and `Sora`/`Funnel Display` for headings.
