import React, { useMemo, useState } from 'react';
import {
  Gauge,
  Flag,
  ListTodo,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Users,
  GitBranch,
  Layers,
} from 'lucide-react';
import {
  KpiCard,
  HealthBadge,
  LookbackSelect,
  AnalyticsEmptyState,
} from './AnalyticsShared';
import {
  computeObjectiveTimeBar,
  extractTaskDistribution,
  formatDeliveryWindow,
  formatHours,
  formatPercent,
  formatShortDate,
  getHealthMeta,
  getInitials,
  isFiniteNumber,
  normalizeHealthState,
  useLiveServerClock,
} from '../../utils/analytics/metrics';

const SUB_TABS = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'teams', label: 'Teams' },
  { id: 'milestones', label: 'Milestones' },
];

/**
 * Screen 1 — ANALYTICS FOR ORG ADMIN / PROJECT LEAD
 * Implements Figma design + PRD Chapter 14 (Sections 14.2, 14.3, 14.4, 14.5, 14.6, 14.8, 14.11, 14.12).
 */
const OrgProjectLeadAnalytics = ({
  project,
  lookback = '30d',
  onLookbackChange,
  isRefreshing = false,
  isOversightOnly = false,
}) => {
  const [activeSubTab, setActiveSubTab] = useState('tasks');
  const [expandedMilestones, setExpandedMilestones] = useState({});

  const analytics = useMemo(() => project?.analytics || {}, [project?.analytics]);
  const schedule = analytics?.schedule || project?.schedule || null;
  const nowMs = useLiveServerClock(
    schedule?.server_now || analytics?.server_now || analytics?.computed_at
  );

  // Task distribution across the 6 canonical states (PRD 14.2)
  const taskDist = useMemo(
    () => extractTaskDistribution(analytics, project?.tasks),
    [analytics, project?.tasks]
  );

  // Task completion percentage — backend precomputed preferred, null => Unavailable (PRD 14.2 & 14.11)
  const taskCompletionPercent = useMemo(() => {
    if (isFiniteNumber(analytics?.task_completion_percent)) {
      return analytics.task_completion_percent;
    }
    if (isFiniteNumber(analytics?.completion_percent)) {
      return analytics.completion_percent;
    }
    if (taskDist.totalTasks > 0) {
      return (taskDist.counts.completed / taskDist.totalTasks) * 100;
    }
    return null;
  }, [analytics, taskDist]);

  // Milestones summary — explicitly achieved/completed ONLY (on-track is NOT completed, PRD 14.6 & 14.12)
  // Merge analytics.milestone_analytics with project.milestones so task_completion_percent, goals, and ids stay aligned
  const milestones = useMemo(() => {
    const overviewMilestones = Array.isArray(project?.milestones) ? project.milestones : [];
    const analyticsMilestones = Array.isArray(analytics?.milestone_analytics)
      ? analytics.milestone_analytics
      : [];

    if (analyticsMilestones.length === 0) return overviewMilestones;
    if (overviewMilestones.length === 0) return analyticsMilestones;

    return analyticsMilestones.map((am, idx) => {
      const match =
        overviewMilestones.find(
          (om) =>
            (am?.id !== undefined && om?.id === am.id) ||
            (am?.title && (om?.milestone_title === am.title || om?.title === am.title))
        ) || overviewMilestones[idx];
      return {
        ...(match || {}),
        ...am,
        id: am?.id ?? match?.id ?? idx,
        milestone_title: am?.milestone_title || am?.title || match?.milestone_title || match?.title,
        goals: match?.goals || am?.goals || match?.team_goals || am?.team_goals || [],
      };
    });
  }, [project?.milestones, analytics?.milestone_analytics]);

  const milestoneStats = useMemo(() => {
    const total = milestones.length;
    const completed = milestones.filter((m) => {
      const status = String(m?.status || '').toLowerCase();
      const health = normalizeHealthState(m?.analytics?.health_state || m?.health_state);
      return (
        m?.is_completed === true ||
        m?.analytics?.schedule?.is_completed === true ||
        status === 'completed' ||
        status === 'achieved' ||
        health === 'completed'
      );
    }).length;

    const attentionCount = milestones.filter((m) => {
      const health = normalizeHealthState(m?.analytics?.health_state || m?.health_state);
      return health === 'at-risk' || health === 'overdue';
    }).length;

    const nextUp = milestones.find((m) => {
      const status = String(m?.status || '').toLowerCase();
      return status !== 'completed' && status !== 'achieved' && m?.is_completed !== true;
    });

    return { total, completed, attentionCount, nextUp };
  }, [milestones]);

  // Teams list — merge period-scoped analytics.teams_breakdown / team_comparisons with overview project.teams
  const teams = useMemo(() => {
    const breakdown = Array.isArray(analytics?.team_comparisons)
      ? analytics.team_comparisons
      : Array.isArray(analytics?.teams_breakdown)
      ? analytics.teams_breakdown
      : [];
    const overviewTeams = Array.isArray(project?.teams)
      ? project.teams
      : Array.isArray(project?.jobs)
      ? project.jobs
      : [];

    if (breakdown.length === 0) return overviewTeams;
    if (overviewTeams.length === 0) return breakdown;

    return breakdown.map((bt, idx) => {
      const match = overviewTeams.find(
        (ot) =>
          (bt?.team_id !== undefined && (ot?.team_id === bt.team_id || ot?.id === bt.team_id)) ||
          (bt?.id !== undefined && (ot?.id === bt.id || ot?.team_id === bt.id))
      );
      return {
        ...(match || {}),
        ...bt,
        id: bt?.team_id ?? bt?.id ?? match?.team_id ?? match?.id ?? idx,
        worker_count: bt?.worker_count ?? match?.worker_count,
        workers: bt?.workers ?? match?.workers,
        lead_name: bt?.lead_name ?? match?.lead_name,
      };
    });
  }, [analytics?.team_comparisons, analytics?.teams_breakdown, project?.teams, project?.jobs]);

  // Objective health (strictly backend-precomputed, PRD 14.4)
  const healthState =
    analytics?.health_state ?? project?.health_state ?? null;
  const healthMeta = getHealthMeta(healthState);
  const healthReason =
    analytics?.health_reason ||
    project?.health_reason ||
    (milestoneStats.attentionCount > 0
      ? `${milestoneStats.attentionCount} ${
          milestoneStats.attentionCount === 1 ? 'milestone needs' : 'milestones need'
        } attention`
      : healthMeta.key === 'on-track'
      ? 'All delivery checkpoints pacing on plan'
      : healthMeta.key === 'unavailable'
      ? 'Health evidence unavailable'
      : null);

  // Edge-computed elapsed project time bar (PRD 14.3, PD-14-01) — uncapped numeric percentage!
  const timeBar = useMemo(
    () => computeObjectiveTimeBar(schedule, nowMs),
    [schedule, nowMs]
  );

  const deliveryWindowLabel =
    formatDeliveryWindow(schedule) || 'Delivery schedule unavailable';

  // Review SLA, First-pass quality, Review breakdown (PRD 14.6 & 14.8)
  const reviewSlaHours = isFiniteNumber(analytics?.deliverable_review_sla_hours)
    ? analytics.deliverable_review_sla_hours
    : null;
  const reviewTargetHours = isFiniteNumber(analytics?.review_target_hours)
    ? analytics.review_target_hours
    : isFiniteNumber(project?.review_target_hours)
    ? project.review_target_hours
    : null;
  const reviewSampleSize = isFiniteNumber(analytics?.review_cycle_sample_size)
    ? analytics.review_cycle_sample_size
    : null;

  const firstPassRate = isFiniteNumber(analytics?.submission_quality_rate)
    ? analytics.submission_quality_rate
    : null;
  const firstPassSampleSize = isFiniteNumber(analytics?.first_pass_sample_size)
    ? analytics.first_pass_sample_size
    : reviewSampleSize;

  const reviewBreakdown =
    analytics?.deliverable_review_status || analytics?.review_breakdown || {};
  const reviewSubmitted = isFiniteNumber(reviewBreakdown?.pending_review)
    ? reviewBreakdown.pending_review
    : isFiniteNumber(reviewBreakdown?.submitted)
    ? reviewBreakdown.submitted
    : taskDist.counts.submitted;
  const reviewApproved = isFiniteNumber(reviewBreakdown?.approved)
    ? reviewBreakdown.approved
    : taskDist.counts.completed;
  const reviewReturned = isFiniteNumber(reviewBreakdown?.returned)
    ? reviewBreakdown.returned
    : taskDist.counts.returned;
  const independentEntriesCount = isFiniteNumber(
    reviewBreakdown?.independent_entries_total
  )
    ? reviewBreakdown.independent_entries_total
    : null;
  const dependencyBlockers = isFiniteNumber(analytics?.dependency_blocked_count)
    ? analytics.dependency_blocked_count
    : isFiniteNumber(analytics?.dependency_blockers_count)
    ? analytics.dependency_blockers_count
    : null;

  const toggleMilestoneExpand = (id) => {
    setExpandedMilestones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Visible legend segments (always show the core 5 from Figma + Returned whenever > 0)
  const visibleLegendSegments = taskDist.segments.filter(
    (seg) => seg.key !== 'returned' || seg.count > 0
  );

  return (
    <div className="space-y-5">
      {isOversightOnly && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between">
          <span>
            Viewing <strong>Organization Oversight</strong> summary (read-only project-level aggregates).
          </span>
          {analytics?.computed_at && (
            <span className="text-slate-400">
              Snapshot: {formatShortDate(analytics.computed_at, true)}
            </span>
          )}
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Average completion (Task Completion %) */}
        <KpiCard
          title="Average completion"
          icon={Gauge}
          iconBgClass="bg-blue-50 text-blue-600"
          footer={
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2255D7] rounded-full transition-all duration-500"
                style={{
                  width: isFiniteNumber(taskCompletionPercent)
                    ? `${Math.min(Math.max(taskCompletionPercent, 0), 100)}%`
                    : '0%',
                }}
              />
            </div>
          }
        >
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {formatPercent(taskCompletionPercent)}
            </span>
            {isFiniteNumber(taskCompletionPercent) && (
              <span className="text-sm text-slate-500 font-normal">Completed</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {taskDist.counts.completed}/{taskDist.totalTasks} total tasks
          </p>
        </KpiCard>

        {/* Card 2: Milestones (explicitly achieved/completed ratio) */}
        <KpiCard
          title="Milestones"
          icon={Flag}
          iconBgClass="bg-emerald-50 text-emerald-600"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {milestoneStats.completed}/{milestoneStats.total}
            </span>
            <span className="text-sm text-slate-500 font-normal">Completed</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 truncate">
            {milestoneStats.nextUp
              ? `Next up: ${
                  milestoneStats.nextUp.milestone_title ||
                  milestoneStats.nextUp.title ||
                  'Untitled milestone'
                }`
              : milestoneStats.total > 0
              ? 'All milestones completed'
              : 'No milestones defined'}
          </p>
        </KpiCard>

        {/* Card 3: Active tasks (In Progress count clearly labelled per PRD 14.6) */}
        <KpiCard
          title="Active tasks"
          icon={ListTodo}
          iconBgClass="bg-purple-50 text-purple-600"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {taskDist.counts['in-progress']}/{taskDist.totalTasks}
            </span>
            <span className="text-sm text-slate-500 font-normal">In Progress</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {taskDist.activeUnfinishedCount} unfinished across {teams.length}{' '}
            {teams.length === 1 ? 'team' : 'teams'}
          </p>
        </KpiCard>

        {/* Card 4: Risk level (Backend Calculated Objective Health, PD-14-02) */}
        <KpiCard
          title="Risk level"
          icon={AlertTriangle}
          iconBgClass="bg-amber-50 text-amber-600"
        >
          <div className="pt-0.5">
            <HealthBadge healthState={healthState} variant="dark" />
          </div>
          <p className="text-xs text-slate-500 mt-2.5 line-clamp-2">
            {healthReason || 'No active risk alerts'}
          </p>
        </KpiCard>
      </div>

      {/* Sub-tab Switcher & Lookback Dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="bg-slate-100/90 p-1 rounded-xl inline-flex items-center gap-1"
          role="tablist"
          aria-label="Analytics sections"
        >
          {SUB_TABS.filter((tab) => !(isOversightOnly && tab.id === 'teams')).map(
            (tab) => {
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            }
          )}
        </div>

        <div className="flex items-center gap-3">
          {isRefreshing && (
            <span className="text-xs text-slate-400">Updating period...</span>
          )}
          <LookbackSelect
            value={lookback}
            onChange={onLookbackChange}
            disabled={isRefreshing}
          />
        </div>
      </div>

      {/* SUB-TAB 1: TASKS */}
      {activeSubTab === 'tasks' && (
        <div className="space-y-5">
          {/* Distribution + Blue Elapsed Project Time Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Task distribution (2/3 width) */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Task distribution
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Where all {taskDist.totalTasks} project{' '}
                  {taskDist.totalTasks === 1 ? 'task sits' : 'tasks sit'} right now
                </p>

                {/* Multi-segment progress bar */}
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex gap-0.5 mt-6">
                  {taskDist.totalTasks > 0 &&
                    taskDist.segments.map((seg) => {
                      if (seg.count <= 0) return null;
                      const widthPct =
                        isFiniteNumber(seg.percent) && seg.percent > 0
                          ? seg.percent
                          : (seg.count / taskDist.totalTasks) * 100;
                      return (
                        <div
                          key={seg.key}
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: seg.color,
                          }}
                          title={`${seg.label}: ${seg.count} (${Math.round(widthPct)}%)`}
                          className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                        />
                      );
                    })}
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-6 pt-1">
                {visibleLegendSegments.map((seg) => (
                  <div key={seg.key} className="flex flex-col">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${seg.dotClass}`}
                      />
                      <span className="truncate">{seg.label}</span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1 text-xs">
                      <span className="font-bold text-slate-900">
                        {isFiniteNumber(seg.percent)
                          ? `${Math.round(seg.percent)}%`
                          : '—'}
                      </span>
                      <span className="text-slate-400">· {seg.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blue Elapsed Project Time Card (1/3 width, edge-computed PD-14-01) */}
            <div className="bg-gradient-to-br from-[#2255D7] to-[#1D4ED8] rounded-2xl p-6 text-white shadow-sm flex flex-col justify-between min-h-[196px]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-blue-100">
                  Total project time used
                </p>
                {timeBar.isOverrun && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-white">
                    Overrun
                  </span>
                )}
              </div>

              <div className="my-4">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-4xl font-bold tracking-tight">
                    {isFiniteNumber(timeBar.percent)
                      ? `${Math.round(timeBar.percent)}%`
                      : 'Unavailable'}
                  </span>
                  <span className="text-sm font-medium text-blue-100">
                    {healthMeta.heroText}
                  </span>
                </div>

                <div className="w-full h-1.5 bg-white/25 rounded-full overflow-hidden mt-4">
                  <div
                    className="h-full bg-white rounded-full transition-all duration-500"
                    style={{ width: `${timeBar.trackWidth}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-blue-100/90">{deliveryWindowLabel}</p>
            </div>
          </div>

          {/* Bottom 3 Review & Quality Cards (visible in Screen 1) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Review SLA turnaround */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                <h4 className="text-sm font-semibold text-slate-900">
                  Review SLA turnaround
                </h4>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {reviewSlaHours !== null ? `${formatHours(reviewSlaHours)}h` : 'Unavailable'}
                </span>
                {reviewSlaHours !== null && (
                  <span className="text-xs text-slate-500">avg human review</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {reviewTargetHours !== null && reviewSlaHours !== null
                  ? `Target: ${reviewTargetHours}h (${Math.round(
                      (reviewSlaHours / reviewTargetHours) * 100
                    )}% of target)`
                  : reviewSampleSize !== null
                  ? `Based on ${reviewSampleSize} human review ${
                      reviewSampleSize === 1 ? 'cycle' : 'cycles'
                    }`
                  : 'No qualifying human review cycles in period'}
              </p>
            </div>

            {/* First-pass quality */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <h4 className="text-sm font-semibold text-slate-900">
                  First-pass quality
                </h4>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {formatPercent(firstPassRate, 1)}
                </span>
                {firstPassRate !== null && (
                  <span className="text-xs text-slate-500">approved first pass</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {firstPassSampleSize !== null && firstPassSampleSize > 0
                  ? `${firstPassSampleSize} first-review ${
                      firstPassSampleSize === 1 ? 'decision' : 'decisions'
                    } in period`
                  : 'No first-pass human decisions recorded in period'}
              </p>
            </div>

            {/* Review breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  Review breakdown
                </h4>
                {dependencyBlockers !== null && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                    <GitBranch size={11} />
                    {dependencyBlockers} dep. blockers
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="bg-amber-50/70 rounded-xl p-2.5 text-center">
                  <p className="text-lg font-bold text-amber-700">{reviewSubmitted}</p>
                  <p className="text-[11px] text-amber-700/80">Submitted</p>
                </div>
                <div className="bg-emerald-50/70 rounded-xl p-2.5 text-center">
                  <p className="text-lg font-bold text-emerald-700">{reviewApproved}</p>
                  <p className="text-[11px] text-emerald-700/80">Approved</p>
                </div>
                <div className="bg-orange-50/70 rounded-xl p-2.5 text-center">
                  <p className="text-lg font-bold text-orange-700">{reviewReturned}</p>
                  <p className="text-[11px] text-orange-700/80">Returned</p>
                </div>
              </div>

              {independentEntriesCount !== null && (
                <p className="text-[11px] text-slate-500 mt-2.5">
                  Includes {independentEntriesCount} independent{' '}
                  {independentEntriesCount === 1 ? 'entry' : 'entries'} (canonical
                  task entries excluded from double-counting).
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TEAMS */}
      {activeSubTab === 'teams' && !isOversightOnly && (
        <div>
          {teams.length === 0 ? (
            <AnalyticsEmptyState
              title="No active teams found"
              description="Team stream metrics will appear once teams are created for this project."
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Team streams comparison
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Each team&apos;s own population, period completions, and turnaround
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Users size={14} />
                  {teams.length} {teams.length === 1 ? 'team' : 'teams'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Team</th>
                      <th className="px-4 py-3 text-right">Members</th>
                      <th className="px-4 py-3 text-right">Task completion</th>
                      <th className="px-4 py-3 text-right">Completed (period)</th>
                      <th className="px-4 py-3 text-right">Avg turnaround</th>
                      <th className="px-6 py-3 text-right">Health</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {teams.map((team, idx) => {
                      const tAnalytics = team?.analytics || team || {};
                      const teamName =
                        team?.team_name ||
                        team?.job_title ||
                        team?.title ||
                        `Team ${idx + 1}`;
                      const membersCount = isFiniteNumber(tAnalytics?.team_size)
                        ? tAnalytics.team_size
                        : isFiniteNumber(team?.worker_count)
                        ? team.worker_count
                        : Array.isArray(team?.employed_worker_info)
                        ? team.employed_worker_info.length
                        : Array.isArray(team?.workers)
                        ? team.workers.length
                        : 0;
                      const teamCompletionPct = isFiniteNumber(
                        tAnalytics?.task_completion_percent
                      )
                        ? tAnalytics.task_completion_percent
                        : isFiniteNumber(tAnalytics?.completion_percent)
                        ? tAnalytics.completion_percent
                        : null;
                      const periodCompleted = isFiniteNumber(tAnalytics?.tasks_completed)
                        ? tAnalytics.tasks_completed
                        : null;
                      const avgTurnaround = isFiniteNumber(
                        tAnalytics?.avg_cycle_time_hours
                      )
                        ? tAnalytics.avg_cycle_time_hours
                        : isFiniteNumber(tAnalytics?.average_cycle_time_hours)
                        ? tAnalytics.average_cycle_time_hours
                        : null;
                      const teamHealth =
                        tAnalytics?.health_state ?? team?.health_state ?? null;

                      return (
                        <tr
                          key={team?.id || team?.team_id || idx}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                                {getInitials('', '', teamName)}
                              </div>
                              <div>
                                <p className="font-medium text-slate-900">{teamName}</p>
                                {team?.lead_name && (
                                  <p className="text-xs text-slate-500">
                                    Lead: {team.lead_name}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right text-slate-700 font-medium">
                            {membersCount}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <span
                              className={`font-semibold ${
                                teamCompletionPct === null
                                  ? 'text-slate-400'
                                  : 'text-slate-900'
                              }`}
                            >
                              {formatPercent(teamCompletionPct)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                            {periodCompleted !== null ? periodCompleted : '—'}
                          </td>
                          <td className="px-4 py-3.5 text-right text-slate-700">
                            {avgTurnaround !== null
                              ? `${formatHours(avgTurnaround)}h`
                              : 'Unavailable'}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <HealthBadge healthState={teamHealth} variant="soft" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: MILESTONES (with read-only nested Team Goals per PRD 8.10) */}
      {activeSubTab === 'milestones' && (
        <div>
          {milestones.length === 0 ? (
            <AnalyticsEmptyState
              title="No milestones yet"
              description="Project milestones and their elapsed time bars and completion rollups will appear here."
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">
                  Project milestones
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Task completion rolls up direct tasks and child team goals; time bars show live elapsed schedule
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Milestone</th>
                      <th className="px-4 py-3">Schedule</th>
                      <th className="px-4 py-3">Time used</th>
                      <th className="px-4 py-3 text-right">Task completion</th>
                      <th className="px-6 py-3 text-right">Health</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {milestones.map((m, idx) => {
                      const mId = m?.id || idx;
                      const mAnalytics = m?.analytics || {};
                      const mSchedule = mAnalytics?.schedule || m?.schedule || null;
                      const mTimeBar = computeObjectiveTimeBar(mSchedule, nowMs);
                      const mTaskPct = isFiniteNumber(mAnalytics?.task_completion_percent)
                        ? mAnalytics.task_completion_percent
                        : isFiniteNumber(m?.task_completion_percent)
                        ? m.task_completion_percent
                        : isFiniteNumber(mAnalytics?.completion_percent)
                        ? mAnalytics.completion_percent
                        : isFiniteNumber(m?.completion_percent)
                        ? m.completion_percent
                        : null;
                      const mHealth = mAnalytics?.health_state ?? m?.health_state ?? null;
                      const childGoals =
                        !isOversightOnly && Array.isArray(m?.goals || m?.team_goals)
                          ? m.goals || m.team_goals
                          : [];
                      const isExpanded = Boolean(expandedMilestones[mId]);

                      return (
                        <React.Fragment key={mId}>
                          <tr className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-6 py-3.5">
                              <div className="flex items-center gap-2">
                                {childGoals.length > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => toggleMilestoneExpand(mId)}
                                    className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                                    aria-label="Toggle nested team goals"
                                  >
                                    {isExpanded ? (
                                      <ChevronDown size={15} />
                                    ) : (
                                      <ChevronRight size={15} />
                                    )}
                                  </button>
                                ) : (
                                  <span className="w-4" />
                                )}
                                <div>
                                  <p className="font-medium text-slate-900">
                                    {m?.milestone_title || m?.title || `Milestone ${idx + 1}`}
                                  </p>
                                  {childGoals.length > 0 && (
                                    <p className="text-[11px] text-slate-400">
                                      {childGoals.length} team{' '}
                                      {childGoals.length === 1 ? 'goal' : 'goals'} (read-only)
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                              {formatShortDate(mSchedule?.due_at)
                                ? `Due ${formatShortDate(mSchedule.due_at, true)}`
                                : 'Unavailable'}
                            </td>
                            <td className="px-4 py-3.5 min-w-[160px]">
                              <div className="flex items-center gap-2.5">
                                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      mTimeBar.isOverrun ? 'bg-red-500' : 'bg-[#2255D7]'
                                    }`}
                                    style={{ width: `${mTimeBar.trackWidth}%` }}
                                  />
                                </div>
                                <span
                                  className={`text-xs font-semibold ${
                                    mTimeBar.percent === null
                                      ? 'text-slate-400'
                                      : mTimeBar.isOverrun
                                      ? 'text-red-600'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {formatPercent(mTimeBar.percent)}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                              {formatPercent(mTaskPct)}
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              <HealthBadge healthState={mHealth} variant="soft" />
                            </td>
                          </tr>

                          {/* Nested Team Goals (strictly read-only for Project Lead, PRD 8.10) */}
                          {isExpanded &&
                            childGoals.map((goal, gIdx) => {
                              const gSchedule = goal?.schedule || goal?.analytics?.schedule || null;
                              const gTimeBar = computeObjectiveTimeBar(gSchedule, nowMs);
                              const gTaskPct = isFiniteNumber(goal?.task_completion_percent)
                                ? goal.task_completion_percent
                                : null;
                              return (
                                <tr
                                  key={goal?.goal_id || goal?.id || gIdx}
                                  className="bg-slate-50/50 text-xs"
                                >
                                  <td className="pl-14 pr-6 py-2.5 text-slate-700">
                                    <div className="flex items-center gap-2">
                                      <Layers size={13} className="text-slate-400" />
                                      <span className="font-medium">
                                        {goal?.title || `Goal ${gIdx + 1}`}
                                      </span>
                                      {goal?.team_name && (
                                        <span className="text-slate-400">
                                          · {goal.team_name}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 text-slate-500">
                                    {formatShortDate(gSchedule?.due_at)
                                      ? `Due ${formatShortDate(gSchedule.due_at)}`
                                      : 'Unavailable'}
                                  </td>
                                  <td className="px-4 py-2.5 text-slate-600">
                                    {formatPercent(gTimeBar.percent)}
                                  </td>
                                  <td className="px-4 py-2.5 text-right text-slate-700">
                                    {formatPercent(gTaskPct)}
                                  </td>
                                  <td className="px-6 py-2.5 text-right">
                                    <HealthBadge
                                      healthState={goal?.health_state ?? goal?.analytics?.health_state}
                                      variant="soft"
                                    />
                                  </td>
                                </tr>
                              );
                            })}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OrgProjectLeadAnalytics;
