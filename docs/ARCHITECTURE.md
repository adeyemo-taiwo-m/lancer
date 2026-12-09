# LANCER Frontend Architecture

> **Source-of-truth note:** This document describes the **verified current implementation** of `C:\Dev\lancer_frontend` and highlights **documented alignment gaps** against the authoritative product specification in [PRD.md](./PRD.md). Whenever current frontend code conflicts with [PRD.md](./PRD.md), [PRD.md](./PRD.md) governs product meaning and target behavior (see PRD Chapter 0.5).

---

## 1. Tech Stack & Tooling (Verified from `package.json`)

| Layer | Technology | Version |
| :---- | :---- | :---- |
| UI Library | React / React DOM | `^19.1.0` |
| Build Tool | Vite (`@vitejs/plugin-react`) | `^6.3.5` / `^4.4.1` |
| Styling | Tailwind CSS + `@tailwindcss/vite` | `^4.1.5` |
| Routing | `react-router-dom` | `^7.5.3` |
| Global State | `@reduxjs/toolkit` + `react-redux` | `^2.8.2` / `^9.2.0` |
| HTTP Client | `axios` | `^1.13.2` |
| Realtime | `socket.io-client` | `^4.8.1` |
| Charts / Analytics | `recharts` | `^2.15.3` |
| Animation | `framer-motion` | `^12.11.0` |
| Icons | `lucide-react`, `react-icons` | `^0.508.0`, `^5.5.0` |
| Search | `fuse.js` | `^7.3.0` |
| Notifications (Toast) | `react-toastify` | `^11.1.0` |
| Head / SEO Metadata | `react-helmet-async` | `^2.0.5` |
| Chat Input Ergonomics | `react-textarea-autosize` | `^8.5.9` |
| Linting | ESLint (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) | `^9.25.0` |
| Git Hooks | `.husky/` directory present (no custom hook scripts currently committed inside `.husky/` root) | — |

### NPM Scripts (`package.json`)

- `npm run dev` — Starts the Vite dev server (`vite`).
- `npm run build` — Produces the production bundle in `dist/` (`vite build`).
- `npm run preview` — Previews the built `dist/` bundle (`vite preview`).
- `npm run lint` — Runs ESLint across the repository (`eslint .`).
- `npm run deploy` — Runs `predeploy` (`npm run build`) and publishes `dist/` via `gh-pages`.
- Note: `"start": "set PORT=3000 && react-scripts start"` exists in `package.json`, though `react-scripts` is not an installed dependency; use `npm run dev`.
- **Automated tests:** No test runner (e.g., Vitest, Jest, Playwright) is currently installed or configured in `package.json`.

### Environment Variables (Keys Verified in `.env`)

- `VITE_API_URL` — Used by `src/Components/socket.js` for the Socket.IO server URL.
- `VITE_ADMIN_SECRET` — Declared in `.env` (do not hardcode or expose secret values in source or docs).

### Deployment & Containerization

- `vite.config.js` — Sets `base: '/'` and registers `react()` and `tailwindcss()` plugins.
- `vercel.json` — SPA fallback rewrite (`/(.*)` → `/index.html`).
- `Dockerfile` — Uses `node:lts-alpine`, installs via `npm install --legacy-peer-deps`, exposes port `5173`, and starts `npm run dev -- --host 0.0.0.0`.

---

## 2. Repository Directory Structure

```text
lancer_frontend/
├── AGENT.md                                   # Coding-agent entry point
├── docs/                                      # Mandatory agent & governance documentation
│   ├── PRD.md                                 # Authoritative LANCER Product Constitution (Chapters 0–14)
│   ├── ARCHITECTURE.md                        # This file
│   ├── DESIGN.md                              # Design tokens, UI patterns, and PRD UX rules
│   └── SKILL.md                               # Coding-agent workflow and enforcement checklist
├── FILE_TRANSFER_GUIDE.md                     # Socket.IO human-to-human file transfer reference
├── SIDE_ASSISTANT_FILE_TRANSFER_INTEGRATION.js
├── index.html                                 # HTML shell + Google Fonts (Inter, Sora, Funnel Display, Material Symbols)
├── src/
│   ├── main.jsx                               # React root + Redux Provider + index.css
│   ├── App.jsx                                # HelmetProvider, ToastContainer, Router, route tree
│   ├── index.css                              # Tailwind v4 import, CSS custom properties, utility classes
│   ├── Components/                            # Shared UI, marketing sections, auth screens, Axios & Socket plumbing
│   │   ├── axios/                             # axios.js, useAxiosPrivate.js, useRefreshToken.js
│   │   ├── socket.js                          # Singleton Socket.IO lifecycle + file transfer helpers
│   │   ├── New users/Signup.jsx
│   │   ├── Platform Users/                    # signin.jsx, Logout.jsx, LogoutModal.jsx
│   │   └── Landing Page/, Hero/, Navbar/, Footer/, Benefits/, FAQs/, etc.
│   ├── Pages/                                 # Top-level route screens and dashboard layout shells
│   │   ├── DashboardClient/                   # DashboardCL.jsx, DashboardMain.jsx, ProjectReport.jsx
│   │   ├── DashboardLancer/                   # DashboardFr.jsx, DashboardNavbar.jsx
│   │   ├── Document/clientDocument.jsx
│   │   ├── Interview/Interview.jsx
│   │   ├── Notifications/Notifications.jsx
│   │   ├── Setup/Setup.jsx
│   │   ├── TaskPage/Taskpage.jsx
│   │   └── profile.jsx
│   ├── Sections/                              # Feature modules grouped by surface/role
│   │   ├── Client Side/                       # Projects/, Client Assistant/, ClienMessa/, Settings/
│   │   ├── Freelancer Side/                   # DashboardView/, Interview/, FreeMessa/, MessageFL/, Settings/, AI modals
│   │   ├── Jobs/                              # JobDashboard, FullJobsDashboard, TaskManager, DocumentManager, Analytics, Chat
│   │   ├── ChatSpace/                         # ConversationList.jsx, P2PChat.jsx
│   │   └── Gethelp/Help.jsx
│   ├── hooks/                                 # Data fetching & socket hooks
│   │   ├── services/                          # useAxiosGetRequest.js, usePost.js
│   │   └── useProject.js, useJobs.js, useProfile.js, useChatJoined.js, useChatSocket.js, useFilePicker.js
│   ├── store/                                 # Redux Toolkit store
│   │   ├── index.js
│   │   ├── middleware/socketMiddleware.js     # Present on disk, currently commented out in store/index.js
│   │   └── slices/                            # userSlice.js, socketSlice.js, messengerSlice.js, dateformatterSlice.js
│   ├── utils/                                 # Auth guards, storage helpers, chat normalizers, shared UI primitives
│   │   ├── AuthGuard/ProtectedRoute.jsx
│   │   ├── useAuth.js, useGetAuth.js
│   │   ├── chat/                              # chatConstant.js, messageIdentity.js, messageProcessor.js, socketMessenger.js, statusManager.js
│   │   ├── components/                        # dynamicFormCard.jsx, filePicker.jsx, pagination.jsx
│   │   ├── file/                              # FileDropZone.jsx, useZone.js
│   │   ├── modal/modal.jsx
│   │   ├── table/TableComponent.jsx
│   │   ├── componentUtility.js
│   │   └── fileTruncate.js
│   └── assets/                                # Static images, SVGs, PNGs, JPGs
```

---

## 3. Application Bootstrap & Routing (`src/main.jsx`, `src/App.jsx`)

- `src/main.jsx` wraps `<App />` in `<StrictMode>` and `<Provider store={store}>`.
- `src/App.jsx` wraps routes in `<HelmetProvider>`, `<ToastContainer />`, `<BrowserRouter>`, and `<Suspense fallback={<PageLoader />}>`.

### Public Routes
- `/` → `Landhome` (`src/Components/Landing Page/home.jsx`)
- `/signup` → `Signup` (`src/Components/New users/Signup.jsx`)
- `/login` → `Signin` (`src/Components/Platform Users/signin.jsx`)

### Protected Routes (Wrapped in `src/utils/AuthGuard/ProtectedRoute.jsx`)
- `/profile_setup` → `Setup`
- `/interview` → `Interview`
- `/task` → `LancerTaskPage`
- `/job-interview` → `Interviewee`
- `/client-assistant` → `ClientAssistant`
- `/assistant-modal` → `AssistantModal`
- `/client-dashboard` (`DashboardCl` shell with `<Outlet />`):
  - index → `DynamicDashboard` (`Pages/DashboardClient/ProjectReport.jsx`)
  - `/client-dashboard/projects` (`ProjectIndex` shell):
    - index → `ProjectOverview` (`Sections/Client Side/Projects/ProjectDashboard.jsx`)
    - `/client-dashboard/projects/:id` → `FullProjectDashboard` (`Sections/Client Side/Projects/Projects.jsx`)
  - `/client-dashboard/documents` → `ClientDocument`
  - `/client-dashboard/settings` → `GeneralSettings`
- `/freelancer-dashboard` (`DashboardFr` shell with `<Outlet />`):
  - index → `DashboardView`
  - `/freelancer-dashboard/settings` → `FreelancerSettings`
  - `/freelancer-dashboard/jobs` (`ProjectIndex` shell):
    - index → `JobsDashboard`
    - `/freelancer-dashboard/jobs/:id` → `FullJobsDashboard`

---

## 4. Authentication & HTTP Layer

### Auth Storage & Route Protection
- `src/utils/useAuth.js` writes the auth object as JSON to `localStorage.getItem('AUTHDATA')`.
- `src/utils/useGetAuth.js` parses `localStorage.getItem('AUTHDATA')` and returns `{}` if absent.
- `src/utils/AuthGuard/ProtectedRoute.jsx` checks `getAuth()?.access_jwt` and redirects to `/login` with `state={{ from: location.pathname }}`.
- `src/Components/Platform Users/signin.jsx` posts credentials to `POST login`, saves the response via `setAuth(response.data)`, and navigates to `/freelancer-dashboard` when `primaryRole === 'freelancer'`, or `/client-dashboard` otherwise. On mount, `Signin` clears both `localStorage` and `sessionStorage`.

### Axios Architecture (`src/Components/axios/`)
- `axios.js` creates:
  - `axiosInstance`: `baseURL: 'https://lancer-web-service.onrender.com/api/'` (currently hardcoded; a commented note references `import.meta.env.VITE_API_URL`).
  - `axiosPrivateInstance`: same `BASE_URL` with `withCredentials: true`.
- `useAxiosPrivate.js` attaches request & response interceptors on `axiosPrivateInstance`:
  - **Request:** Injects `Authorization: Bearer ${access_jwt}`. Omits manual `Content-Type` when `config.data instanceof FormData`; sets `application/json` otherwise.
  - **Response:**
    - On `error?.status === 403` (first attempt), calls `useRefreshToken()` (`GET token_refresh` with `Bearer ${refresh_jwt}`), updates `AUTHDATA.access_jwt`, and retries the original request.
    - On `error.status === 401`, `location.pathname === 'login'`, or `typeof error.status === 'undefined'`, clears `localStorage` and `sessionStorage` and navigates to `/login`.
- `src/hooks/services/useAxiosGetRequest.js` and `usePost.js` provide lightweight wrappers over `useAxiosPrivate`.

---

## 5. State Management (`src/store/`)

Configured in `src/store/index.js` with four registered slices:

| Slice | File | Purpose |
| :---- | :---- | :---- |
| `user` | `src/store/slices/userSlice.js` | Holds `userData` and `auth` (`user_id`, `isAuthenticated`, `tokens.{access, refresh}`). |
| `socket` | `src/store/slices/socketSlice.js` | Tracks `isConnected`, `isConnecting`, `hasJoinedRoom`, `socketId`, `connectionError`. |
| `messenger` | `src/store/slices/messengerSlice.js` | Side-effecting reducer `onMessageSend` that emits `send_agent_message` (when `type === 'ai'`) or `send_message` via `socket`. Serializable check ignores `messenger/onMessageSend` and `file_packet`. |
| `formatter` | `src/store/slices/dateformatterSlice.js` | Legacy reducer `getEstimatedDate` computing estimated due dates and task completion progress from project/job analytics. |

Note: `src/store/middleware/socketMiddleware.js` exists in the repo, but its import and registration are commented out in `src/store/index.js`.

---

## 6. Realtime, Chat & File Transfer Layer

Core files:
- `src/Components/socket.js` — Creates singleton `socket` via `io(import.meta.env.VITE_API_URL, { path: '/socket.io/', transports: ['websocket', 'polling'], auth: { token, user_id } })`. Also exports file transfer helpers (`extractFileMetadata`, `sendFileToUser`, `setupFileTransferHandlers`, `removeFileTransferHandlers`, `downloadFileFromUrl`).
- `src/hooks/useChatJoined.js` — Initializes the singleton socket and emits `join` with `{ room_name: String(userId), user: parseInt(userId) }` on connect/reconnect.
- `src/hooks/useChatSocket.js` — Instantiates `SocketMessageHandler` (`src/utils/chat/socketMessenger.js`) and subscribes to `connect`, `disconnect`, `connect_error`, `new_message`, `status_update`, `control_instruction`.
- `src/utils/chat/chatConstant.js` — Defines `CHAT_TYPES`, `ASSISTANT_IDS`, `getProjectManagerId`, `STATUS_MESSAGE_MAP`, and `ASSISTANT_NAMES`.
- `src/utils/chat/messageIdentity.js` — Client message ID generation (`createClientMessageId`) and pending/incoming message deduplication (`mergeIncomingMessage`, `mergeHistoryWithPendingMessages`).
- `FILE_TRANSFER_GUIDE.md` — Documents the `send_file` / `file_received` socket packet format.

---

## 7. Constitutional Alignment & Known Codebase Gaps

The current codebase was built iteratively prior to full enforcement of the LANCER Product Constitution ([PRD.md](./PRD.md)). Coding agents **MUST NOT** treat legacy frontend workarounds as product truth. Verified gaps to account for when planning or modifying features:

1. **Identity, Category & Position Model (PRD Chapters 1, 2, 3, 6):**
   - Current routing splits surfaces by `client-dashboard` vs `freelancer-dashboard` based on a single `role` value in `signin.jsx`.
   - PRD requires separating immutable **User Category** (Organization Administrator, Employee, Freelancer), **Workspace Position** (Owner/Admin, `p-lead` pool, Member), and contextual **Project Position** (Project Lead, Team Lead, Worker, plus read-only Organization Oversight mode). Workspace `p-lead` standing MUST NOT confer automatic project authority.
2. **Analytics, Time Bars & Objective Health (PRD Chapter 14):**
   - `ProjectReport.jsx` (`calculateProgress`, `projectTimeDiff`), `FullJobsDashboard.jsx` (`calculateDueDate`), and `dateformatterSlice.js` (`getEstimatedDate`) currently compute deadlines locally by adding months/weeks, blend time and job counts, cap percentages at 100%, or use `7`-day high-risk heuristics.
   - `Analytics.jsx` counts milestones where `milestone.analytics.status === 'on-track'` and displays `completion_percent` without distinguishing time used vs work completed.
   - PRD Chapter 14 mandates:
     - **Objective time bars** (Project, Milestone, Goal) are **edge-computed** from backend `schedule` (`start_at`, `due_at`, `completed_at`, `is_completed`, `server_now`) and **MUST NOT be capped at 100%**.
     - **Objective health** (`on-track`, `at-risk`, `overdue`, `completed`, `null`) and all counts/rates/averages are **backend-precomputed** (do not invent client-side health rules or convert `null` to `0`).
     - Clients MUST NOT substitute 30 days for a month; calendar-month durations are resolved into end timestamps by the backend.
3. **Items, Task States & Team Goals (PRD Chapters 5, 6, 8):**
   - `TaskManagement.jsx` currently handles legacy statuses (`completed`, `in_progress`, `pending`, default `Not Started`) and `TableComponent.jsx` has a hardcoded `95/100` score placeholder and a typo (`broder`).
   - PRD Chapter 8 & 14 specify the six canonical Task states (`to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned`), terminal immutability (`completed`/`archived`), Canonical Task Entries vs Independent Entries, and Team Goals nested one level under Project Milestones.
4. **Documents & File Transfer (PRD Chapter 9):**
   - `FILE_TRANSFER_GUIDE.md` notes a `10MB` example limit and `DocumentsManagement.jsx` hardcodes `scope=project`.
   - PRD Chapter 9 defines seven governed document spaces (`workspace`, `organization`, `executive`, `project_space`, `team_space`, `worker_resource`/`deliverable`, `chat`), a **1 GB** single-file upload limit (`[P9-14]`), virtual **Completed Work** (`[P9-12]`), and protection against deleting approved/completed work files (`[P9-11]`).
5. **Known Technical Debt in Infrastructure Files:**
   - `src/Components/axios/axios.js` hardcodes `BASE_URL` instead of reading `import.meta.env.VITE_API_URL`.
   - `src/Components/axios/useAxiosPrivate.js` checks `error?.status` (Axios v1 exposes HTTP status on `error?.response?.status` as well as `error?.status` depending on adapter) and reads `getAuth.access_jwt` in the `useEffect` dependency array even though `getAuth` is a function.
   - `src/Components/socket.js` lines 413–425 reference an undefined `clientSocket` variable inside `setupFileTransferHandlers`.
   - `src/Sections/Client Side/Projects/Projects.jsx` reads `sessionStorage.getItem('PROJECT_ID')` rather than `useParams().id`, and hardcodes `group_chat_${id}_${5}`.
   - `src/store/slices/messengerSlice.js` performs socket `.emit()` side effects directly inside a Redux reducer and has an invalid JS expression `type: 'ai' | 'human'` in `initialState`.

---

## 8. External Dependencies & Specs Not Present in This Repository

The following architectural inputs do **not** exist in `C:\Dev\lancer_frontend` and must be confirmed with the backend repository or project owner before assuming contracts:

- Backend REST OpenAPI / Swagger schema and exact endpoint paths for new PRD capabilities (e.g., Team Goals, Independent Entries, Permission/Policy hierarchy, Integration connections/bindings, Analytics v2 `schedule` / `health_state` payloads).
- Complete Socket.IO event contract for Agent turns, inbox queues, parameter assent, and lead permission approvals (PRD Chapters 11–12).
- Automated testing strategy and CI/CD workflow configuration.
