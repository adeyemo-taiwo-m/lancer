# LANCER Metrics & Analytics Formula Specification (PM Review Reference)

> **Purpose:** Complete formula specification for every metric calculated or rendered in `lancer_frontend`, governed by **LANCER Product Constitution & Governance PRD Chapter 14** ([PRD.md](./PRD.md#L1368-L1538)) and implemented in [src/utils/analytics/metrics.js](../src/utils/analytics/metrics.js).

---

## 1. Calculation Ownership Boundary (PRD 14.1)

| Ownership | What Belongs Here | Rule |
| :---- | :---- | :---- |
| **Backend-Precomputed** | Task counts, task-state distributions, task completion %, team velocity, on-time delivery rate, task turnaround hours, human review turnaround (SLA), first-pass approval rate, `tasks_late`, `weekly_activity`, `goal_summary`, `goal_analytics`, portfolio totals, and **calculated objective health** (`health_state`, `health_reason`, `computed_at`). | Frontend displays backend values directly and handles `null` as **Unavailable** (never `0`). Frontend never invents health rules. |
| **Edge-Computed (Browser Live)** | Objective time-used bars (Projects, Milestones, Goals, Teams), time until deadline, overdue duration, and relative last-activity labels. | Calculated live in the browser from backend timestamps (`start_at`, `due_at`, `completed_at`, `is_completed`, `server_now`) on a 30-second live interval. |

---

## 2. Edge-Computed Formulas (Implemented in Frontend)

### 2.1 Server-Synchronized Live Clock (`useLiveServerClock`, PRD 14.10)

```text
clock_offset_ms = parse(server_now) - Date.now()     (0 if server_now absent)
current_time_ms = Date.now() + clock_offset_ms       (refreshed every 30s)
```

- Avoids silent drift from an inaccurate user device clock.

---

### 2.2 Objective Time Used % — Projects, Milestones, Goals, Teams (`computeObjectiveTimeBar`, PD-14-01 / PRD 14.3)

```text
ending_time = completed_at       if is_completed === true
              current_time_ms    if is_completed === false

Time Used (%) = max(0, ending_time - start_at) / (due_at - start_at) * 100
Visual Track Width (%) = clamp(Time Used %, 0, 100)
```

**Edge Cases & Rules:**
- **Uncapped numeric label:** If an objective finishes after 120 days against a 100-day allocation, the visual bar fills to `100%` (highlighted red as overrun) while the numeric label displays **`120%`**.
- **Completed without timestamp:** If `is_completed === true` and `completed_at` is `null`/missing, returns `null` (**`Unavailable`**) so completed historical work never continues counting to the present.
- **Invalid/missing schedule:** If `start_at` or `due_at` is missing, or `due_at <= start_at`, returns `null` (**`Unavailable`**).
- **Separate from work completion:** Completing all tasks at 25% elapsed time leaves an open objective's time bar at `25%`.

---

### 2.3 Schedule Resolution & Calendar Months (`resolveSchedule`, `addCalendarMonthsUtc`, PRD 14.3)

1. **Primary:** Uses backend-resolved `analytics.schedule` or `entity.schedule` (`start_at`, `due_at`, `completed_at`, `is_completed`, `server_now`).
2. **Legacy compatibility fallback** (only when an endpoint has not yet supplied `schedule.due_at`): Adds calendar months directly in UTC (`Date.UTC(year, month + duration, clampedDay)`)—clamping month-end days (e.g., Jan 31 + 1 month → Feb 28/29).
- **Never substitutes 30 days for 1 month** and never parses locale strings (`toLocaleDateString().split('/')`).

---

### 2.4 Task Deadline (`computeTaskDeadline`, PRD 14.8)

```text
Task Deadline = explicit due_at (if provided by backend)
                otherwise: start_at + (allowed_completion_days * 86,400,000 ms)
```

- Returns `null` (**`Unavailable`**) when `start_at` is missing or `allowed_completion_days <= 0`.

---

### 2.5 Relative Deadline & Overdue Duration (`computeRelativeDeadline`, PRD 14.7 & 14.10)

```text
diff_ms = due_at - current_time_ms

If diff_ms < 0:
  Overdue Duration = max(0, current_time_ms - due_at)
  Display: "Overdue by Xh" (< 24h) or "Overdue by Xd" (>= 24h)
Else:
  Display: "Due < 1h", "Xh left" (< 24h), or "X day(s) left" (>= 24h)
```

- Overdue tasks/projects are **never** silently filtered out or discarded.

---

### 2.6 Relative Last Activity (`computeRelativeActivity`, PRD 14.10)

```text
elapsed_sec = max(0, floor((current_time_ms - last_activity_at) / 1000))
```

- Displays `"Just now"`, `"X minute(s) ago"`, `"X hour(s) ago"`, `"X day(s) ago"`, or formatted date (`>= 7 days`). Missing timestamps display **`Unavailable`**.

---

## 3. Precomputed Backend Metrics & Display Formulas

| Metric | Formula & Population Rules | Null / Empty Behavior | PRD Reference |
| :---- | :---- | :---- | :---- |
| **Task Completion %** | `completed_tasks / total_applicable_tasks * 100` (each non-archived Task counted once; canonical submission Entry excluded from double-counting). | `total === 0` → `null` (**`Unavailable`**, never `0%`) | 14.2, 14.11 |
| **6-State Task Distribution** | Segment `% = state_count / total_applicable_tasks * 100` across `to-do`, `in-progress`, `blocked`, `submitted`, `returned`, `completed`. `archived` excluded. | `total === 0` → segments show `—` | 14.2 |
| **Milestone Completed Ratio** | `explicitly_achieved_or_completed_milestones / total_milestones`. **`on-track` is NOT counted as completed.** | `0/0` if no milestones | 14.6, 14.12 |
| **Milestone Inclusive Task Completion** | Direct milestone Tasks + all child Team Goal Tasks (each counted once). | `null` → **`Unavailable`** | P8-11, 14.2 |
| **Goal Direct Task Completion** | Direct Goal Tasks only (`completed_direct / total_direct * 100`). | `0` tasks → `null` (**`Unavailable`**) | 14.9 |
| **Objective Health (`health_state`)** | Backend ordered priority: (1) Completed → (2) Open & `due_at < computed_at` = Overdue → (3) Unfinished child At Risk/Overdue = At Risk → (4) Direct Tasks `(time_used - direct_completion) > 20 pts` OR `(time_used >= 90% && direct_completion < 100%)` = At Risk → (5) On Track → (6) `null` = Unavailable. | `null` → **`Unavailable`** badge (never counted as On Track) | PD-14-02, 14.4 |
| **Team Velocity** | `tasks_completed` during the selected reporting period (`period_days` = 7 / 30 / 90 or `all_time=true`). Never inferred from current status counts. | `null` → **`Unavailable`** | 14.2, 14.7 |
| **On-Time Delivery Rate** | `completed_tasks_submitted_on_or_before_deadline / completed_tasks_with_valid_deadline_and_submission * 100` within selected period. | `0` qualifying → `null` (**`Unavailable`**) | 14.8 |
| **Tasks Late (`tasks_late`)** | Snapshot count of Tasks with valid `deadline < computed_at` in `to-do`, `in-progress`, `blocked`, or `returned`. Excludes `submitted` and `completed`. | `null` → `—` | 14.7 |
| **Task Turnaround Hours** | `(accepted_submission_time - task_start_time) / 3600` (avg: `sum / qualifying_completed_tasks` in period). Replaces "hours worked" wording. | `0` qualifying → `null` (**`Unavailable`**); `0.0h` is valid | 14.8, 14.12 |
| **Human Review Turnaround (SLA)** | `sum(human_decision_time - cycle_submission_time) / qualifying_human_review_cycles` in period (`deliverable_review_sla_hours`). Excludes automated external approvals & agent decisions. | `0` qualifying → `null` (**`Unavailable`**) | 14.8 |
| **Review Target Gauge %** | `average_human_review_hours / configured_review_target_hours * 100`. **Never hardcodes 24h target.** | Target or average missing → **`Unavailable`** | 14.8 |
| **First-Pass Approval Rate** | `items_approved_on_first_human_review / items_with_first_human_review_in_period * 100` (`submission_quality_rate`). First return stays a first-pass failure even after later approval. | `0` qualifying → `null` (**`Unavailable`**) | 14.8 |
| **Worker Open Queue vs Awaiting Review** | Open queue = `to-do + in-progress + blocked + returned`. Submitted work shown separately as `awaiting review`. | `0` is valid count | 14.7 |
| **Worker Weekly Activity** | 7 dated UTC calendar buckets ending today (`weekly_activity`). Never reconstructed from current status counts. | Missing → explicit Unavailable panel | 14.2, 14.7 |
| **Distinct Project Members** | Unique person count across all teams by user `id` (`deduplicateMembers`). A person in 2 teams counts as 1 project member. | `0` if none | 14.6 |
| **Portfolio Allocated Budget** | `sum(project.budget)` across distinct projects with recorded numeric budgets (`sumAllocatedBudget`). Never expenditure/burn or fabricated rates. | No recorded budgets → **`Unavailable`** | 14.5, 14.12 |

---

## 4. Universal Formatting & Rounding Rules

1. **Round at final display only** (never round intermediate fractions before computing percentages).
2. **`null` ≠ `0`:** Counts may legitimately be `0`, and valid `0.0h` turnaround observations remain valid; however, any rate, average, schedule, or health assessment with missing/unqualifying evidence is `null` and renders as **`Unavailable`** (or `—`).
3. **Mandatory Terminology (PRD 14.12):**
   - **Time Used / Time Elapsed** (never generic "Progress" or "Completion Rate" for time bars).
   - **Task Turnaround Hours** (never "Hours Utilized" or "Hours Worked").
   - **Allocated Budget** (never "Budget Spent", expenditure, or burn).
   - **All-Work Completion** whenever Tasks + Independent Entries are combined (never substituted for Task Completion).

---

## 5. Legacy Calculation Defects Fixed in Phase 3

| Screen / File | Legacy Bug Found | Fixed Implementation |
| :---- | :---- | :---- |
| `ProjectReport.jsx` | Labeled portfolio budget `"Budget Spent"`; blended time + jobs `(time + jobs)/2`; capped time bar at `100%`; used 7-day risk heuristic & `/ 30` month math. | Renamed to **`Allocated Budget`**; live edge-computed uncapped **Time Used** bar (`PD-14-01`); backend `health_state` & live `computeRelativeDeadline`. |
| `ProjectDashboard.jsx` | Fabricated budgets (`workers * 500 * duration`); locale-broken `.split('/')` dates; client-side `isAtRisk`; `project.jobs[index]` member bug; `init_date` as last activity. | Recorded `project.budget` (`Unavailable` if absent); `resolveSchedule`; backend `health_state`; `deduplicateMembers`; real `last_activity_at`. |
| `dateformatterSlice.js` & `Projects.jsx` | Locale-broken `.split('/')` dates; `0/0` coerced to `0%`; overwrote team roster per job; hardcoded `'1 hour ago'` / `'3 hours ago'`. | Pure UTC calendar fallback + backend `schedule.due_at`; `null` for `0/0`; `deduplicateMembers`; live `computeObjectiveTimeBar` & `computeRelativeActivity`. |
| `FullJobsDashboard.jsx` | Displayed `duration_progress_percent` under `"Completion Rate"`; added `completion_time` days to **`Date.now()`** (moving deadline every day!). | Separated **Time Used** (edge-computed `computeObjectiveTimeBar`) from **Task Completion** (`completed/total`); fixed task deadline via `computeTaskDeadline`. |
| `JobDashboard.jsx` | Fabricated `$500 * duration` price & fake `5%` empty progress; `TODO` loop only ran for last job. | Recorded `job.budget` (`Unavailable` if absent); per-job `resolveSchedule` & live `computeObjectiveTimeBar`. |
| `DashboardView.jsx` & `TaskManager.jsx` | Filtered `status === 'complete'` instead of `'completed'`; added raw `duration` as days; used `submission_time` as due date. | Canonical `computeTaskCompletion`, `resolveSchedule`, `computeTaskDeadline`, and live `computeRelativeActivity`. |
| `Projects/Analytics.jsx` & `Jobs/Analytics.jsx` (Phase 1) | Counted `on-track` milestones as completed; displayed task count as `%`; hardcoded `42`, `totalHours: 160`, `+12%`; broken ternary always rendered `"0"`. | Replaced with role-scoped PRD Chapter 14 screens (`OrgProjectLeadAnalytics`, `TeamLeadAnalytics`, `WorkerAnalytics`). |
