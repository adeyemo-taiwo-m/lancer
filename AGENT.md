# AGENT.md — LANCER Frontend Coding Agent Instructions

This repository (`lancer_frontend`) is the React + Vite frontend for **LANCER**, a multi-workspace project execution and governance platform.

---

## 1. Mandatory Reading Order (Read Before Every Task)

Before proposing plans, writing code, or modifying UI/state/API logic, you **MUST** read the governance and engineering documents stored in `docs/`:

1. **[docs/PRD.md](./docs/PRD.md)** — **Authoritative LANCER Product Constitution and Governance PRD (Chapters 0–14).** Defines product boundaries, vocabulary, authority model, domain invariants, and analytics formulas.
2. **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — Verified frontend stack, folder structure, routing, auth/Axios/Redux/Socket.IO architecture, and known legacy gaps against the PRD.
3. **[docs/DESIGN.md](./docs/DESIGN.md)** — Verified typography, CSS color tokens, layout shells, component primitives, and PRD-mandated UI presentation rules.
4. **[docs/SKILL.md](./docs/SKILL.md)** — Step-by-step frontend engineering workflow, domain checklists, legacy pitfalls to avoid, and verification standards.
5. **[docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)** — Ordered implementation roadmap and trackable checklist (Analytics pages, Password method, Chapter 14 Metrics audit, and remaining simple fixes).
6. **[docs/METRICS_FORMULAS.md](./docs/METRICS_FORMULAS.md)** — PM-ready specification of every edge-computed and backend-precomputed metric formula implemented in `src/utils/analytics/metrics.js`.

---

## 2. Source-of-Truth Precedence (PRD Section 0.5)

When existing code, older guides, or assumptions disagree, resolve conflicts in this strict order:

1. Constitutional principles (Chapter 1) and active normative rules in **[docs/PRD.md](./docs/PRD.md)**.
2. Accepted product/architectural decisions (e.g., `PD-12-01`, `PD-13-01`..`PD-13-03`, `PD-14-01`, `PD-14-02`).
3. Approved architecture and integration specifications (**[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)**, **[docs/DESIGN.md](./docs/DESIGN.md)**).
4. Legacy frontend code or older feature notes (such as legacy client-side calculations or `FILE_TRANSFER_GUIDE.md`), which **MUST NOT** override higher-precedence rules.

---

## 3. Zero-Guessing Policy

- **NEVER guess** backend API endpoints, request/response schemas, permission rules, Socket.IO event names, or unverified design tokens.
- Verify existing frontend behavior directly in `src/` before editing.
- If a required backend contract, payload field, or visual specification is not present in `src/` or `docs/`, **stop and ask the user for clarification** instead of inventing placeholder behavior.

---

## 4. Non-Negotiable Constitutional Guardrails

Every frontend feature, view, state update, and UI control MUST uphold these invariants from [docs/PRD.md](./docs/PRD.md):

- **Explicit Scoped Authority (Ch. 1, 2, 3, 6):** Never infer project or item authority from User Category (`Organization Administrator`, `Employee`, `Freelancer`), functional job title, or Workspace Position (`p-lead`). Project authority comes strictly from explicit current Project Lead, Team Lead, or active Team Worker assignment.
- **Visibility ≠ Mutation Authority (Ch. 1, 6, 8, 9, 10):** Hiding a control does not enforce security, and read visibility never implies write authority. Organization Oversight for non-leading admins is strictly read-only.
- **Workspace & Project Isolation (Ch. 1, 3, 5, 10):** Never leak data across workspaces, projects, teams, or private items. Former/displaced members lose access and future notifications.
- **Milestones vs. Team Goals (Ch. 5, 6, 8):** Project Milestones are governed exclusively by the Project Lead. Team Goals are single-level children of a Project Milestone governed exclusively by the active Team Lead. Project Leads read nested goals read-only and cannot mutate or attach Tasks to them.
- **Items & Terminal History (Ch. 8):** Preserve the 6 canonical Task states (`to-do`, `in-progress`, `blocked`, `submitted`, `completed`, `returned`). Never allow ordinary edits, resubmission, reopening, or deletion of `completed`/`archived` Tasks or `approved`/`archived` Entries.
- **Documents & Completed Work (Ch. 9):** Respect the 7 governed document spaces, enforce the 1 GB file upload cap, treat **Completed Work** as a virtual derived view (not a mutable folder), protect files attached to completed Tasks/approved Entries from deletion, and never expose private storage URLs on download failure.
- **Conversations & Notifications (Ch. 10):** Messages are permanent history (no participant edit/delete). Item activity cards belong only in authorized direct conversations, never in Workspace messaging or group rooms.
- **Agents & Permissions (Ch. 11, 12):** Separate **Parameter Assent** (conversation user) from **Permission Approval** (responsible lead), and separate **Available Choices** from **Current Selection** (`PD-12-01`).
- **Analytics & Time Bars (Ch. 14):**
  - Project, Milestone, and Goal progress bars are **edge-computed elapsed time** (`PD-14-01`) and **MUST NOT be capped at 100%** in their labels.
  - Objective health (`PD-14-02`) and all counts/rates/averages are **backend-precomputed** — do not invent browser health heuristics or coerce `null` to `0`.
  - Use **task turnaround hours** (never "hours worked") and **allocated budget** (never expenditure/burn).

---

## 5. Repository Quick Commands

```bash
npm run dev      # Start Vite dev server
npm run lint     # Run ESLint across the repository
npm run build    # Production build into dist/
npm run preview  # Preview dist/ build locally
```

*(Note: No automated test runner is currently configured in `package.json`. Always run `npm run lint` and `npm run build` after code changes.)*
