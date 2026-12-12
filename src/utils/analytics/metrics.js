import { useEffect, useRef, useState } from 'react';

/**
 * Canonical six active task states defined in PRD Chapters 8 & 14.
 * Archived tasks are excluded from current workload and task-completion denominators.
 */
export const CANONICAL_TASK_STATES = [
  { key: 'to-do', label: 'To-Do', color: '#CBD5E1', dotClass: 'bg-slate-300' },
  { key: 'in-progress', label: 'In Progress', color: '#2563EB', dotClass: 'bg-blue-600' },
  { key: 'blocked', label: 'Blocked', color: '#EF4444', dotClass: 'bg-red-500' },
  { key: 'submitted', label: 'Submitted', color: '#F59E0B', dotClass: 'bg-amber-500' },
  { key: 'returned', label: 'Returned', color: '#F97316', dotClass: 'bg-orange-500' },
  { key: 'completed', label: 'Completed', color: '#10B981', dotClass: 'bg-emerald-500' },
];

export const LOOKBACK_OPTIONS = [
  { id: '7d', label: 'Last 7 Days', shortLabel: '7d', params: { period_days: 7 } },
  { id: '30d', label: 'Last 30 Days', shortLabel: '30d', params: { period_days: 30 } },
  { id: '90d', label: 'Last 90 Days', shortLabel: '90d', params: { period_days: 90 } },
  { id: 'all', label: 'All Time', shortLabel: 'All time', params: { all_time: true } },
];

export const HEALTH_BADGE_MAP = {
  'on-track': {
    label: 'On Track',
    darkPillClass: 'bg-[#0F172A] text-white',
    softPillClass: 'bg-emerald-50 text-emerald-700',
    heroText: 'on track',
  },
  'at-risk': {
    label: 'At Risk',
    darkPillClass: 'bg-amber-600 text-white',
    softPillClass: 'bg-amber-50 text-amber-700',
    heroText: 'at risk',
  },
  overdue: {
    label: 'Overdue',
    darkPillClass: 'bg-red-600 text-white',
    softPillClass: 'bg-red-50 text-red-700',
    heroText: 'overdue',
  },
  completed: {
    label: 'Completed',
    darkPillClass: 'bg-emerald-600 text-white',
    softPillClass: 'bg-emerald-50 text-emerald-700',
    heroText: 'completed',
  },
  unavailable: {
    label: 'Unavailable',
    darkPillClass: 'bg-slate-500 text-white',
    softPillClass: 'bg-slate-100 text-slate-600',
    heroText: 'unavailable',
  },
};

export function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function toTimestampMs(value) {
  if (value === null || value === undefined || value === '') return null;
  const ms = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Normalizes backend health_state values strictly per PRD 14.4 & 14.11.
 * Never fabricates health from client-side heuristics; unknown/null returns 'unavailable'.
 */
export function normalizeHealthState(healthState) {
  if (!healthState || typeof healthState !== 'string') return 'unavailable';
  const normalized = healthState.trim().toLowerCase().replace(/_/g, '-');
  if (normalized === 'on-track' || normalized === 'on track') return 'on-track';
  if (normalized === 'at-risk' || normalized === 'at risk') return 'at-risk';
  if (normalized === 'overdue' || normalized === 'delayed') return 'overdue';
  if (normalized === 'completed' || normalized === 'achieved') return 'completed';
  return 'unavailable';
}

export function getHealthMeta(healthState) {
  const key = normalizeHealthState(healthState);
  return { key, ...(HEALTH_BADGE_MAP[key] || HEALTH_BADGE_MAP.unavailable) };
}

/**
 * Synchronized live clock hook (PRD 14.10).
 * Anchors to backend `server_now` when provided so edge calculations do not rely
 * silently on an inaccurate device clock, and ticks on an interval.
 */
export function useLiveServerClock(serverNowIso, intervalMs = 30000) {
  const offsetRef = useRef(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const serverMs = toTimestampMs(serverNowIso);
    offsetRef.current = serverMs !== null ? serverMs - Date.now() : 0;
    setNowMs(Date.now() + offsetRef.current);
  }, [serverNowIso]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now() + offsetRef.current);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return nowMs;
}

/**
 * Edge-computed objective time bar (PRD 14.3, PD-14-01).
 *
 * Time used % = max(0, ending_time - start_at) / (due_at - start_at) * 100
 * - ending_time = completed_at when explicitly completed, else live server-synced now.
 * - Completed objective with missing completed_at MUST return null (never keep counting).
 * - Numeric percentage is NEVER capped at 100% (e.g. 120% remains 120%).
 * - Visual track fill clamps cleanly to [0, 100].
 */
export function computeObjectiveTimeBar(schedule, nowMs) {
  if (!schedule || typeof schedule !== 'object') {
    return { percent: null, trackWidth: 0, isOverrun: false, startMs: null, dueMs: null };
  }

  const startMs = toTimestampMs(schedule.start_at);
  const dueMs = toTimestampMs(schedule.due_at);
  const isCompleted = Boolean(schedule.is_completed);
  const completedMs = toTimestampMs(schedule.completed_at);

  if (startMs === null || dueMs === null || dueMs <= startMs) {
    return { percent: null, trackWidth: 0, isOverrun: false, startMs, dueMs };
  }

  if (isCompleted && completedMs === null) {
    return { percent: null, trackWidth: 0, isOverrun: false, startMs, dueMs };
  }

  const endingMs = isCompleted ? completedMs : nowMs;
  if (!isFiniteNumber(endingMs)) {
    return { percent: null, trackWidth: 0, isOverrun: false, startMs, dueMs };
  }

  const rawPercent = (Math.max(0, endingMs - startMs) / (dueMs - startMs)) * 100;
  return {
    percent: rawPercent,
    trackWidth: Math.min(Math.max(rawPercent, 0), 100),
    isOverrun: rawPercent > 100,
    startMs,
    dueMs,
  };
}

/**
 * Formats an absolute short date (e.g., "Aug 15" or "Jan 25").
 */
export function formatShortDate(dateInput, includeYear = false) {
  const ms = toTimestampMs(dateInput);
  if (ms === null) return null;
  const opts = includeYear
    ? { month: 'short', day: 'numeric', year: 'numeric' }
    : { month: 'short', day: 'numeric' };
  return new Date(ms).toLocaleDateString('en-US', opts);
}

/**
 * Formats a delivery window label from backend schedule timestamps.
 */
export function formatDeliveryWindow(schedule) {
  if (!schedule) return null;
  const startLabel = formatShortDate(schedule.start_at);
  const dueLabel = formatShortDate(schedule.due_at);
  if (startLabel && dueLabel) return `Delivery window ${startLabel} – ${dueLabel}`;
  if (dueLabel) return `Due ${dueLabel}`;
  return null;
}

/**
 * Edge-computed relative deadline label (PRD 14.7 & 14.10).
 * Preserves overdue work (negative remaining time) instead of discarding it.
 */
export function computeRelativeDeadline(dueAtIso, nowMs) {
  const dueMs = toTimestampMs(dueAtIso);
  if (dueMs === null || !isFiniteNumber(nowMs)) {
    return { label: 'Unavailable', isOverdue: false, daysDelta: null };
  }

  const diffMs = dueMs - nowMs;
  const absHours = Math.abs(diffMs) / 3600000;
  const absDays = Math.ceil(absHours / 24);

  if (diffMs < 0) {
    if (absHours < 24) {
      const h = Math.max(1, Math.floor(absHours));
      return { label: `Overdue by ${h}h`, isOverdue: true, daysDelta: -absDays };
    }
    return {
      label: `Overdue by ${absDays}d`,
      isOverdue: true,
      daysDelta: -absDays,
    };
  }

  if (absHours < 1) {
    return { label: 'Due < 1h', isOverdue: false, daysDelta: 0 };
  }
  if (absHours < 24) {
    return { label: `${Math.ceil(absHours)}h left`, isOverdue: false, daysDelta: 0 };
  }
  return {
    label: `${absDays} ${absDays === 1 ? 'day' : 'days'} left`,
    isOverdue: false,
    daysDelta: absDays,
  };
}

/**
 * Edge-computed relative last activity label (PRD 14.10).
 */
export function computeRelativeActivity(timestampIso, nowMs) {
  const ts = toTimestampMs(timestampIso);
  if (ts === null || !isFiniteNumber(nowMs)) return 'Unavailable';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return formatShortDate(ts, true) || 'Unavailable';
}

/**
 * Formats a nullable percentage without coercing null to 0 (PRD 14.2 & 14.11).
 */
export function formatPercent(value, decimals = 0) {
  if (!isFiniteNumber(value)) return 'Unavailable';
  return `${decimals > 0 ? value.toFixed(decimals) : Math.round(value)}%`;
}

/**
 * Formats nullable hours (preserving valid 0h observations, PRD 14.2 & 14.8).
 */
export function formatHours(value, decimals = 1) {
  if (!isFiniteNumber(value)) return 'Unavailable';
  return `${Number(value).toFixed(decimals)}`;
}

/**
 * Normalizes a task status string into one of the six canonical PRD states.
 */
export function normalizeTaskStatusKey(status) {
  if (!status || typeof status !== 'string') return 'to-do';
  const key = status.trim().toLowerCase().replace(/_/g, '-');
  if (key === 'todo' || key === 'to-do' || key === 'not-started' || key === 'pending') return 'to-do';
  if (key === 'in-progress' || key === 'in progress') return 'in-progress';
  if (key === 'blocked') return 'blocked';
  if (key === 'submitted' || key === 'in-review' || key === 'awaiting-review') return 'submitted';
  if (key === 'returned' || key === 'revision') return 'returned';
  if (key === 'completed' || key === 'complete' || key === 'approved') return 'completed';
  if (key === 'archived') return 'archived';
  return 'to-do';
}

/**
 * Extracts normalized counts and percentages across the 6 canonical Task states.
 * Prefers backend precomputed `task_status_counts` / `task_status_percentages`.
 * Excludes `archived` tasks from current workload denominators (PRD 14.2).
 */
export function extractTaskDistribution(analytics, fallbackTasks = []) {
  const counts = {
    'to-do': 0,
    'in-progress': 0,
    blocked: 0,
    submitted: 0,
    returned: 0,
    completed: 0,
  };

  const backendCounts = analytics?.task_status_counts;
  if (backendCounts && typeof backendCounts === 'object') {
    Object.entries(backendCounts).forEach(([rawKey, val]) => {
      const normalized = normalizeTaskStatusKey(rawKey);
      if (normalized !== 'archived' && Object.prototype.hasOwnProperty.call(counts, normalized)) {
        counts[normalized] += Number(val) || 0;
      }
    });
  } else if (Array.isArray(fallbackTasks)) {
    fallbackTasks.forEach((task) => {
      const normalized = normalizeTaskStatusKey(task?.status);
      if (normalized !== 'archived' && Object.prototype.hasOwnProperty.call(counts, normalized)) {
        counts[normalized] += 1;
      }
    });
  }

  const sumFromCounts = Object.values(counts).reduce((acc, n) => acc + n, 0);
  const totalTasks = isFiniteNumber(analytics?.total_tasks) ? analytics.total_tasks : sumFromCounts;
  const backendPcts = analytics?.task_status_percentages;

  const segments = CANONICAL_TASK_STATES.map((stateMeta) => {
    const count = counts[stateMeta.key] || 0;
    let percent = null;
    if (backendPcts && isFiniteNumber(backendPcts[stateMeta.key])) {
      percent = backendPcts[stateMeta.key];
    } else if (totalTasks > 0) {
      percent = (count / totalTasks) * 100;
    }
    return {
      ...stateMeta,
      count,
      percent,
    };
  });

  const activeUnfinishedCount =
    counts['to-do'] + counts['in-progress'] + counts.blocked + counts.submitted + counts.returned;
  const openQueueCount =
    counts['to-do'] + counts['in-progress'] + counts.blocked + counts.returned;

  return {
    counts,
    segments,
    totalTasks,
    activeUnfinishedCount,
    openQueueCount,
  };
}

/**
 * Resolves the authorized analytics audience strictly from explicit position/lead
 * records (PRD Chapters 1, 6, 14) without inferring authority from functional title
 * or workspace p-lead standing alone.
 */
export function resolveAnalyticsAudience(entity, authData, fallbackAudience = 'project_lead') {
  const explicitAudience =
    entity?.analytics?.audience ||
    entity?.viewer_position ||
    entity?.project_position ||
    entity?.user_position ||
    entity?.position;

  if (typeof explicitAudience === 'string') {
    const normalized = explicitAudience.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (normalized === 'org_admin' || normalized === 'organization_admin' || normalized === 'oversight') {
      return 'org_admin';
    }
    if (normalized === 'project_lead') return 'project_lead';
    if (normalized === 'team_lead') return 'team_lead';
    if (normalized === 'worker') return 'worker';
  }

  const currentUserId = authData?.user_id ?? authData?.id;
  if (currentUserId !== undefined && currentUserId !== null) {
    const uid = String(currentUserId);
    if (entity?.lead_id !== undefined && entity?.lead_id !== null) {
      // On a project object, lead_id is Project Lead; on a job/team object, lead_id is Team Lead.
      if (String(entity.lead_id) === uid) {
        return entity?.project_id || entity?.job_title ? 'team_lead' : 'project_lead';
      }
    }
    if (entity?.is_team_lead === true) return 'team_lead';
    if (Array.isArray(entity?.teams || entity?.jobs)) {
      const list = entity.teams || entity.jobs;
      const leadsATeam = list.some(
        (t) => t?.lead_id !== undefined && t?.lead_id !== null && String(t.lead_id) === uid
      );
      if (leadsATeam) return 'team_lead';
    }
  }

  return fallbackAudience;
}

/**
 * Computes initials safely from firstname/lastname or display name.
 */
export function getInitials(firstName, lastName, fallbackName = '') {
  if (firstName || lastName) {
    const f = (firstName || '').trim().charAt(0);
    const l = (lastName || '').trim().charAt(0);
    return `${f}${l}`.toUpperCase() || '?';
  }
  const parts = String(fallbackName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return '?';
}

/**
 * Builds query string for lookback reporting periods (PRD 14.2).
 */
export function buildLookbackQuery(lookbackId) {
  const option = LOOKBACK_OPTIONS.find((o) => o.id === lookbackId) || LOOKBACK_OPTIONS[1];
  const params = new URLSearchParams();
  if (option.params.all_time) {
    params.set('all_time', 'true');
  } else if (option.params.period_days) {
    params.set('period_days', String(option.params.period_days));
  }
  return params.toString();
}

/**
 * Pure UTC calendar-month addition without locale string parsing or 30-day approximations.
 * Used strictly as a fallback when legacy payloads omit backend-resolved `schedule.due_at`.
 */
export function addCalendarMonthsUtc(startMs, months) {
  if (!isFiniteNumber(startMs) || !isFiniteNumber(months) || months <= 0) return null;
  const start = new Date(startMs);
  const wholeMonths = Math.trunc(months);
  const targetYear = start.getUTCFullYear();
  const targetMonth = start.getUTCMonth() + wholeMonths;
  const day = start.getUTCDate();

  // Clamp day to end of target month (e.g., Jan 31 + 1 month -> Feb 28/29)
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0)
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  return Date.UTC(
    targetYear,
    targetMonth,
    clampedDay,
    start.getUTCHours(),
    start.getUTCMinutes(),
    start.getUTCSeconds(),
    start.getUTCMilliseconds()
  );
}

/**
 * Resolves a normalized objective schedule for Projects, Milestones, Goals, or Teams.
 * Priority:
 * 1. Backend-supplied `analytics.schedule` or `entity.schedule` (PRD 14.3 & 14.11).
 * 2. Safe legacy fallback using `init_date` + `due_at` (or calendar-month `duration`),
 *    preserving PRD 14.3 invariant: completed objectives without `completed_at` never
 *    continue counting to the present.
 */
export function resolveSchedule(entity) {
  if (!entity || typeof entity !== 'object') return null;

  const explicit = entity?.analytics?.schedule || entity?.schedule;
  if (explicit && typeof explicit === 'object') {
    return {
      start_at: explicit.start_at ?? null,
      due_at: explicit.due_at ?? null,
      completed_at: explicit.completed_at ?? null,
      is_completed: Boolean(explicit.is_completed),
      server_now: explicit.server_now ?? entity?.analytics?.server_now ?? null,
    };
  }

  const startAt = entity.start_at || entity.init_date || null;
  const startMs = toTimestampMs(startAt);
  const explicitDue = entity.due_at || entity.deadline || null;

  let resolvedDueAt = explicitDue;
  if (!resolvedDueAt && startMs !== null && isFiniteNumber(Number(entity.duration)) && Number(entity.duration) > 0) {
    const dueMs = addCalendarMonthsUtc(startMs, Number(entity.duration));
    if (dueMs !== null) resolvedDueAt = new Date(dueMs).toISOString();
  }

  const statusNorm = String(entity.status || '').trim().toLowerCase();
  const isCompleted =
    entity.is_completed === true ||
    statusNorm === 'completed' ||
    statusNorm === 'achieved';

  return {
    start_at: startAt,
    due_at: resolvedDueAt,
    completed_at: entity.completed_at || null,
    is_completed: isCompleted,
    server_now: entity?.analytics?.server_now ?? entity?.analytics?.computed_at ?? null,
  };
}

/**
 * Canonical task completion summary (PRD 14.2 & 14.11).
 * - Counts each applicable non-archived Task once.
 * - Returns percent: null (Unavailable) when total === 0 (never coerces null/empty to 0%).
 */
export function computeTaskCompletion(analytics, fallbackTasks = []) {
  const dist = extractTaskDistribution(analytics, fallbackTasks);
  const completed = dist.counts.completed;
  const total = dist.totalTasks;

  let percent = null;
  if (isFiniteNumber(analytics?.task_completion_percent)) {
    percent = analytics.task_completion_percent;
  } else if (isFiniteNumber(analytics?.completion_percent)) {
    percent = analytics.completion_percent;
  } else if (total > 0) {
    percent = (completed / total) * 100;
  }

  return { completed, total, percent };
}

/**
 * Task deadline calculation (PRD 14.8).
 * Prefers backend `due_at`; otherwise `start_at + allowed_completion_days`.
 * Missing or invalid inputs return null (no calculable deadline).
 */
export function computeTaskDeadline(startAt, allowedDurationDays, explicitDueAt = null) {
  const explicitMs = toTimestampMs(explicitDueAt);
  if (explicitMs !== null) return explicitMs;

  const startMs = toTimestampMs(startAt);
  const days = Number(allowedDurationDays);
  if (startMs === null || !Number.isFinite(days) || days <= 0) return null;

  return startMs + days * 24 * 60 * 60 * 1000;
}

/**
 * Deduplicates distinct people across project teams/jobs (PRD 14.6:
 * a person in two teams is not two project members).
 */
export function deduplicateMembers(jobsOrTeams = []) {
  if (!Array.isArray(jobsOrTeams)) return [];
  const seen = new Map();
  const addPerson = (member) => {
    if (!member || typeof member !== 'object') return;
    const key =
      member.user_id !== undefined && member.user_id !== null
        ? String(member.user_id)
        : member.id !== undefined && member.id !== null
        ? String(member.id)
        : `${member.email || ''}-${member.firstname || member.full_name || member.name || ''}-${member.lastname || member.surname || ''}`;
    if (!seen.has(key)) {
      seen.set(key, member);
    }
  };

  jobsOrTeams.forEach((entry) => {
    if (!entry || typeof entry !== 'object') return;
    const roster =
      entry.employed_worker_info ||
      entry.workers ||
      entry.members ||
      entry.team_members ||
      entry.employees;
    if (Array.isArray(roster)) {
      roster.forEach(addPerson);
      return;
    }
    const isTeamContainer =
      entry.team_name !== undefined ||
      entry.job_title !== undefined ||
      entry.team_id !== undefined;
    if (
      !isTeamContainer &&
      (entry.firstname !== undefined ||
        entry.full_name !== undefined ||
        entry.name !== undefined ||
        entry.email !== undefined ||
        entry.user_id !== undefined)
    ) {
      addPerson(entry);
    }
  });
  return Array.from(seen.values());
}

/**
 * Sums recorded allocated budgets across distinct projects without fabricating rates (PRD 14.5 & 14.12).
 */
export function sumAllocatedBudget(projects = []) {
  if (!Array.isArray(projects) || projects.length === 0) {
    return { total: null, hasAny: false };
  }
  let total = 0;
  let hasAny = false;
  projects.forEach((project) => {
    const raw = project?.budget;
    if (raw !== null && raw !== undefined && raw !== '') {
      const num = Number(raw);
      if (Number.isFinite(num)) {
        total += num;
        hasAny = true;
      }
    }
  });
  return { total: hasAny ? total : null, hasAny };
}

/**
 * Formats a recorded numeric currency amount without fabricating $0 when unavailable.
 */
export function formatCurrency(value, currencySymbol = '$') {
  if (value === null || value === undefined || value === '') return 'Unavailable';
  const num = Number(value);
  if (!Number.isFinite(num)) return 'Unavailable';
  return `${currencySymbol}${num.toLocaleString()}`;
}

/**
 * Checks whether an analytics payload contains real computed metrics from /api/analytics
 * rather than just empty scaffolding or fallback project metadata.
 */
export function hasAnalyticsMetrics(payload) {
  if (!payload || typeof payload !== 'object') return false;
  return Boolean(
    payload.task_status_counts ||
      payload.tasks_completed !== undefined ||
      payload.total_tasks !== undefined ||
      payload.on_time_delivery_rate !== undefined ||
      payload.on_time_rate !== undefined ||
      payload.deliverable_review_sla_hours !== undefined ||
      payload.submission_quality_rate !== undefined ||
      payload.worker_leaderboard ||
      payload.worker_analytics ||
      payload.team_comparisons ||
      payload.teams_breakdown ||
      payload.milestone_analytics ||
      payload.goal_analytics ||
      payload.weekly_activity ||
      payload.personal
  );
}

/**
 * Extracts a human-readable message from an Axios/API error object without
 * treating an empty `{}` initial hook state as an error.
 */
export function extractApiErrorMessage(err) {
  if (!err || typeof err !== 'object') return null;
  const data = err.response?.data;
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
    if (typeof data.error_message === 'string' && data.error_message.trim()) {
      return data.error_message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
    if (typeof data.detail === 'string' && data.detail.trim()) return data.detail.trim();
  }
  if (typeof err.message === 'string' && err.message.trim()) return err.message.trim();
  return null;
}

