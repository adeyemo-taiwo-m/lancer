# Lancer Frontend

The Lancer frontend is a `React` + `Vite` application that powers the public marketing site, authentication flows, client dashboards, freelancer dashboards, project and job workspaces, and realtime chat interfaces for human and AI-assisted interactions.


## Tech Stack

The frontend currently uses:

- `react` and `react-dom` for UI rendering
- `vite` for local development and production builds
- `react-router-dom` for routing and nested layouts
- `@reduxjs/toolkit` and `react-redux` for shared state
- `axios` for HTTP requests
- `socket.io-client` for realtime chat and event delivery
- `tailwindcss` and `@tailwindcss/vite` for styling
- `lucide-react` and `react-icons` for icons
- `framer-motion` for animation
- `recharts` for charts and analytics visualizations
- `react-helmet-async` for document metadata
- `react-textarea-autosize` for chat input ergonomics

Project-level configuration lives in:

- `package.json`
- `vite.config.js`
- `eslint.config.js`

## Scripts

Common scripts:

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
```

What they do:

- `npm run dev` starts the Vite development server
- `npm run build` creates a production build in `dist/`
- `npm run preview` serves the production build locally
- `npm run lint` runs ESLint

## Application Entry Points

The application starts from:

- `src/main.jsx`
- `src/App.jsx`

### `src/main.jsx`

This file:

- creates the React root
- imports global styles
- wraps the app in the Redux `Provider`

### `src/App.jsx`

This file defines the route tree and top-level providers:

- `HelmetProvider`
- `BrowserRouter`
- `Suspense` for lazy-loaded screens
- `ProtectedRoute` for authenticated sections

## Source Structure

The `src/` directory is organized mostly by responsibility and feature surface.

```text
src/
  Components/
  Pages/
  Sections/
  hooks/
  store/
  utils/
  assets/
  index.css
  App.jsx
  main.jsx
```

### `src/Components`

Shared UI and shared infrastructure-style code live here.

Examples:

- `Components/New users/Signup.jsx`
- `Components/Platform Users/signin.jsx`
- `Components/Platform Users/Logout.jsx`
- `Components/axios/axios.js`
- `Components/axios/useAxiosPrivate.js`
- `Components/axios/useRefreshToken.js`
- `Components/socket.js`
- `Components/Navbar/Navbar.jsx`
- `Components/Footer/Footer.jsx`

This folder contains both reusable UI and some application plumbing such as Axios and Socket.IO setup.

### `src/Pages`

This folder contains route-level screens and dashboard shells.

Examples:

- `Pages/Setup/Setup.jsx`
- `Pages/Interview/Interview.jsx`
- `Pages/TaskPage/Taskpage.jsx`
- `Pages/DashboardClient/DashboardCL.jsx`
- `Pages/DashboardClient/DashboardMain.jsx`
- `Pages/DashboardClient/ProjectReport.jsx`
- `Pages/DashboardLancer/DashboardFr.jsx`

In practice, these files either represent full routes or act as layout containers that render nested routes with `<Outlet />`.

### `src/Sections`

This is where most feature implementation lives. It is grouped primarily by role or workspace.

Top-level groupings include:

- `Sections/Client Side/`
- `Sections/Freelancer Side/`
- `Sections/Jobs/`
- `Sections/ChatSpace/`
- `Sections/Profile Settings/`
- `Sections/Gethelp/`

Examples:

- `Sections/Client Side/Projects/`
- `Sections/Client Side/Client Assistant/`
- `Sections/Freelancer Side/DashboardView/`
- `Sections/Freelancer Side/Interview/`
- `Sections/Jobs/`

If a change is specific to a user role or a workspace surface, it will usually be implemented here.

### `src/hooks`

Reusable hooks for data loading and realtime setup live here.

Key files:

- `hooks/useProject.js`
- `hooks/useJobs.js`
- `hooks/useProfile.js`
- `hooks/useChatSocket.js`
- `hooks/useChatJoined.js`
- `hooks/services/useAxiosGetRequest.js`

These hooks are commonly used to keep page and section components thinner by moving request and socket logic out of the UI.

### `src/store`

Redux store setup, slices, and middleware live here.

Key files:

- `store/index.js`
- `store/slices/userSlice.js`
- `store/slices/socketSlice.js`
- `store/slices/messengerSlice.js`
- `store/slices/dateformatterSlice.js`
- `store/middleware/socketMiddleware.js`

### `src/utils`

Utility logic that does not fit cleanly into UI, hooks, or store lives here.

Examples:

- `utils/AuthGuard/ProtectedRoute.jsx`
- `utils/useAuth.js`
- `utils/useGetAuth.js`
- `utils/chat/chatConstant.js`
- `utils/chat/messageProcessor.js`
- `utils/chat/socketMessenger.js`
- `utils/componentUtility.js`

### `src/assets`

Static assets such as images, logos, SVGs, and illustration files live here.

## Routing Overview

Routing is defined in `src/App.jsx`.

### Public Routes

These routes do not require authentication:

- `/`
- `/signup`
- `/login`

### Protected Routes

Authenticated sections are wrapped in `ProtectedRoute`.

Protected examples include:

- `/profile_setup`
- `/interview`
- `/task`
- `/client-dashboard`
- `/client-dashboard/projects`
- `/client-dashboard/settings`
- `/freelancer-dashboard`
- `/freelancer-dashboard/jobs`
- `/client-assistant`
- `/assistant-modal`
- `/job-interview`

### Nested Layout Pattern

The dashboards use nested routes. Layout files render shared navigation and a nested `<Outlet />` for child content.

Important layout files:

- `Pages/DashboardClient/DashboardCL.jsx`
- `Pages/DashboardLancer/DashboardFr.jsx`
- `Sections/Client Side/Projects/ProjectIndex.jsx`

## Authentication Model

Authentication currently relies heavily on `localStorage`.

Important pieces:

- `utils/useAuth.js` stores auth data in `AUTHDATA`
- `utils/useGetAuth.js` reads auth data back out of `AUTHDATA`
- `utils/AuthGuard/ProtectedRoute.jsx` checks for `access_jwt`
- `Components/Platform Users/signin.jsx` handles login and redirects by role

This means route access and authenticated request behavior depend on auth data being present in browser storage.

## API Layer

The HTTP layer is built on Axios.

Core files:

- `Components/axios/axios.js`
- `Components/axios/useAxiosPrivate.js`
- `Components/axios/useRefreshToken.js`
- `hooks/services/useAxiosGetRequest.js`

### Axios Instances

`Components/axios/axios.js` defines:

- `axiosInstance` for general/public use
- `axiosPrivateInstance` for authenticated requests

### Authenticated Requests

`useAxiosPrivate.js` adds request and response interceptors so authenticated routes can attach authorization headers and retry refresh logic when needed.

### Shared GET Hook

`hooks/services/useAxiosGetRequest.js` is a convenience hook used across many dashboards and sections to fetch backend data with the authenticated Axios client.

## State Management

Redux is configured in `store/index.js`.

The store currently registers these slices:

- `user`
- `socket`
- `messenger`
- `formatter`

### `userSlice`

File: `store/slices/userSlice.js`

Responsibilities:

- stores `userData`
- stores normalized auth state
- tracks `user_id`
- stores access and refresh tokens
- exposes actions such as `setAuthData` and `clearAuthData`

### `socketSlice`

File: `store/slices/socketSlice.js`

Responsibilities:

- tracks whether the socket is connected
- tracks whether a connection is in progress
- tracks whether the room has been joined
- stores socket ID and connection errors

### `messengerSlice`

File: `store/slices/messengerSlice.js`

Responsibilities:

- stores message send payload state
- emits either `send_message` or `send_agent_message` depending on message type

### `dateformatterSlice`

File: `store/slices/dateformatterSlice.js`

Responsibilities:

- derives estimated dates
- derives progress values
- exposes project/job summary values used in dashboard cards and analytics views

## Realtime And Chat Architecture

Realtime communication is handled through `socket.io-client`.

Core files:

- `Components/socket.js`
- `hooks/useChatJoined.js`
- `hooks/useChatSocket.js`
- `utils/chat/chatConstant.js`
- `utils/chat/messageProcessor.js`
- `utils/chat/socketMessenger.js`

### Socket Bootstrap

`Components/socket.js` contains low-level socket initialization and connection lifecycle handling.

### Room Join Flow

`hooks/useChatJoined.js` is responsible for joining the logged-in user into their socket room after connection.

### Chat Binding

`hooks/useChatSocket.js` connects a socket instance to a specific chat UI and wires up:

- `connect`
- `disconnect`
- `connect_error`
- `new_message`
- `status_update`
- `control_instruction`

### Message Normalization

The codebase uses helper classes to normalize chat history and live socket events into consistent UI message objects:

- `utils/chat/messageProcessor.js`
- `utils/chat/socketMessenger.js`

These helpers handle concerns like:

- message type detection
- sender labeling
- deduplication
- file message formatting
- status message formatting

## Styling Approach

Global styling begins in `src/index.css`.

The project uses:

- Tailwind CSS utility classes directly in components
- CSS variables in `:root` for colors and fonts
- a few custom utility classes under `@layer utilities`

This means styling is mostly co-located with JSX, while design tokens are centralized in the global stylesheet.

## Main Functional Areas

### Public Marketing And Entry Flow

The marketing and entry experience is mostly under `Components/` and includes:

- landing page UI
- navigation
- hero and supporting sections
- signup and login

Representative files:

- `Components/Landing Page/home.jsx`
- `Components/Hero/Hero.jsx`
- `Components/Navbar/Navbar.jsx`
- `Components/Footer/Footer.jsx`

### Client Experience

Client-facing product areas are primarily under:

- `Pages/DashboardClient/`
- `Sections/Client Side/`

This includes:

- dashboard shell
- projects
- analytics
- team management
- task management
- documents
- personal and group messaging
- client assistants
- settings

### Freelancer Experience

Freelancer-facing product areas are primarily under:

- `Pages/DashboardLancer/`
- `Sections/Freelancer Side/`
- `Sections/Jobs/`

This includes:

- freelancer dashboard shell
- job workspace views
- interview flows
- tools and assistants
- messaging
- dashboard task views

## Suggested Reading Order

A good onboarding path through the codebase is:

1. `src/main.jsx`
2. `src/App.jsx`
3. `src/store/index.js`
4. `src/Components/axios/axios.js`
5. `src/Components/axios/useAxiosPrivate.js`
6. `src/utils/AuthGuard/ProtectedRoute.jsx`
7. One dashboard shell:
   `Pages/DashboardClient/DashboardCL.jsx` or `Pages/DashboardLancer/DashboardFr.jsx`
8. One feature-heavy workspace:
   `Sections/Client Side/Projects/Projects.jsx` or `Sections/Jobs/FullJobsDashboard.jsx`
9. The realtime layer:
   `Components/socket.js`, `hooks/useChatSocket.js`, and `utils/chat/socketMessenger.js`

## Current Architectural Notes

There are a few patterns worth knowing early:

- The codebase is organized well enough to navigate, but naming is not fully standardized yet.
- Some route-level views live in `Pages/`, while much of the real feature logic lives in `Sections/`.
- Authentication behavior is split between Redux state and `localStorage`, but the practical source of truth for route protection is `localStorage`.
- The socket middleware file exists, but the middleware is currently commented out in the store setup.
- Chat functionality has both newer abstractions and older code paths, so changes in this area should be traced carefully from the specific UI surface being edited.

## Where To Start When Making Changes

A practical way to trace a feature is:

1. Start in `src/App.jsx` and identify the owning route.
2. Find the page or layout shell that renders that route.
3. Move into the feature implementation under `Sections/`.
4. Check whether data comes from a custom hook, Redux slice, or browser storage.
5. If chat is involved, trace the socket path through `Components/socket.js`, `hooks/useChatSocket.js`, and the `utils/chat/` helpers.

## Summary

The frontend is structured around role-based user experiences, with shared systems for routing, auth, state, requests, and realtime messaging.

The most useful mental model is:

- `Pages` define route-level containers
- `Sections` implement most feature behavior
- `hooks` encapsulate repeated request and socket setup logic
- `store` manages shared state
- `Components` contains shared UI plus some infrastructure code
- `utils` contains low-level app helpers, especially around auth and chat

Starting from that model makes the codebase much easier to navigate and extend.
