import React, { useMemo } from 'react';
import {
  Zap,
  TrendingUp,
  Clock,
  BadgeCheck,
  Link2,
  Hourglass,
  AlarmClock,
  RotateCcw,
  Target,
} from 'lucide-react';
import {
  KpiCard,
  HealthBadge,
  LookbackSelect,
  ReviewSlaGauge,
} from './AnalyticsShared';
import {
  LOOKBACK_OPTIONS,
  computeObjectiveTimeBar,
  extractTaskDistribution,
  formatHours,
  formatPercent,
  formatShortDate,
  getInitials,
  isFiniteNumber,
  useLiveServerClock,
} from '../../utils/analytics/metrics';

const AVATAR_TONES = [
  'bg-sky-50 text-sky-700',
  'bg-amber-50 text-amber-700',
  'bg-indigo-50 text-indigo-700',
  'bg-violet-50 text-violet-700',
  'bg-emerald-50 text-emerald-700',
];

/**
 * Screen 2 — ANALYTICS FOR TEAM LEAD
 * Implements Figma design + PRD Chapter 14 (Sections 14.2, 14.3, 14.7, 14.8, 14.9, 14.11).
 */
const TeamLeadAnalytics = ({
  team,
  lookback = '90d',
  onLookbackChange,
  isRefreshing = false,
}) => {
  const analytics = useMemo(() => team?.analytics || {}, [team?.analytics]);
  const nowMs = useLiveServerClock(
    analytics?.schedule?.server_now || analytics?.server_now || analytics?.computed_at
  );

  const periodOption =
    LOOKBACK_OPTIONS.find((opt) => opt.id === lookback) || LOOKBACK_OPTIONS[2];

  const taskDist = useMemo(
    () => extractTaskDistribution(analytics, team?.tasks),
    [analytics, team?.tasks]
  );

  // Team velocity: Tasks completed during the selected period (PRD 14.7)
  const velocityCount = isFiniteNumber(analytics?.tasks_completed)
    ? analytics.tasks_completed
    : null;

  const teamStreamName =
    team?.team_name ||
    team?.job_title ||
    team?.title ||
    'Active team stream';

  // On-time rate (PRD 14.8) — null => Unavailable
  const onTimeRate = isFiniteNumber(analytics?.on_time_delivery_rate)
    ? analytics.on_time_delivery_rate
    : isFiniteNumber(analytics?.on_time_rate)
    ? analytics.on_time_rate
    : null;

  // Tasks late snapshot (PRD 14.7: valid deadline < computed_at and status to-do/in-progress/blocked/returned)
  const tasksLateCount = isFiniteNumber(analytics?.tasks_late)
    ? analytics.tasks_late
    : null;

  // Human review SLA & target (PRD 14.8 — never hardcode 24h target!)
  const reviewSlaHours = isFiniteNumber(analytics?.deliverable_review_sla_hours)
    ? analytics.deliverable_review_sla_hours
    : null;
  const reviewTargetHours = isFiniteNumber(analytics?.review_target_hours)
    ? analytics.review_target_hours
    : isFiniteNumber(team?.review_target_hours)
    ? team.review_target_hours
    : null;

  // First-pass submission quality (PRD 14.8)
  const submissionQualityRate = isFiniteNumber(analytics?.submission_quality_rate)
    ? analytics.submission_quality_rate
    : null;

  // Stream health counts (PRD 14.7)
  const activeBlockersCount = isFiniteNumber(analytics?.active_blockers)
    ? analytics.active_blockers
    : taskDist.counts.blocked;
  const pendingReviewsCount = isFiniteNumber(analytics?.pending_reviews)
    ? analytics.pending_reviews
    : taskDist.counts.submitted;
  const returnedCount = isFiniteNumber(analytics?.returned_tasks)
    ? analytics.returned_tasks
    : taskDist.counts.returned;

  // Worker leaderboard rows (each worker's own assignment attribution — never repeating team totals, PRD 14.6 & 14.7)
  const workerRows = useMemo(() => {
    const backendRows =
      analytics?.worker_leaderboard ||
      analytics?.worker_analytics ||
      analytics?.workers;

    if (Array.isArray(backendRows) && backendRows.length > 0) {
      return backendRows.map((w, idx) => ({
        id: w?.worker_id ?? w?.user_id ?? w?.id ?? idx,
        name:
          w?.name ||
          w?.full_name ||
          `${w?.firstname || ''} ${w?.lastname || ''}`.trim() ||
          `Worker ${idx + 1}`,
        initials: getInitials(w?.firstname, w?.lastname, w?.name || w?.full_name),
        role: w?.role || w?.functional_role || w?.employee_role || w?.title || 'Contributor',
        assigned: isFiniteNumber(w?.assigned_tasks)
          ? w.assigned_tasks
          : isFiniteNumber(w?.assigned)
          ? w.assigned
          : null,
        completed: isFiniteNumber(w?.tasks_completed)
          ? w.tasks_completed
          : isFiniteNumber(w?.completed_tasks)
          ? w.completed_tasks
          : isFiniteNumber(w?.completed)
          ? w.completed
          : null,
        inProgress: isFiniteNumber(w?.in_progress_tasks)
          ? w.in_progress_tasks
          : isFiniteNumber(w?.in_progress)
          ? w.in_progress
          : null,
        avgTurnaround: isFiniteNumber(w?.avg_cycle_time_hours)
          ? w.avg_cycle_time_hours
          : isFiniteNumber(w?.average_cycle_time_hours)
          ? w.average_cycle_time_hours
          : isFiniteNumber(w?.personal_avg_cycle_time_hours)
          ? w.personal_avg_cycle_time_hours
          : null,
      }));
    }

    // Fallback to roster info when backend worker_leaderboard isn't present yet (do NOT invent counts)
    const roster = team?.employed_worker_info || team?.workers || [];
    if (Array.isArray(roster) && roster.length > 0) {
      return roster.map((w, idx) => ({
        id: w?.id ?? idx,
        name:
          `${w?.firstname || ''} ${w?.lastname || ''}`.trim() ||
          w?.name ||
          `Worker ${idx + 1}`,
        initials: getInitials(w?.firstname, w?.lastname, w?.name),
        role: w?.employee_role || w?.functional_role || w?.role || 'Team Member',
        assigned: null,
        completed: null,
        inProgress: null,
        avgTurnaround: null,
      }));
    }

    return [];
  }, [analytics, team]);

  // Goal analytics in Team Lead view (PRD 14.9 & 14.11)
  const goalSummary = analytics?.goal_summary || null;
  const goalAnalytics = Array.isArray(analytics?.goal_analytics)
    ? analytics.goal_analytics
    : [];

  return (
    <div className="space-y-5">
      {/* Compact Lookback Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Team stream metrics for{' '}
          <span className="font-semibold text-slate-700">{teamStreamName}</span>
          {isFiniteNumber(analytics?.team_size) && (
            <span> · {analytics.team_size} members</span>
          )}
        </p>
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

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Team velocity */}
        <KpiCard
          title="Team velocity"
          icon={Zap}
          iconBgClass="bg-blue-50 text-blue-600"
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {velocityCount !== null ? velocityCount : 'Unavailable'}
            </span>
            {velocityCount !== null && (
              <span className="text-sm text-slate-500">
                Tasks done ({periodOption.shortLabel})
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5 truncate">{teamStreamName}</p>
        </KpiCard>

        {/* Card 2: Team on-time rate */}
        <KpiCard
          title="Team on-time rate"
          icon={TrendingUp}
          iconBgClass="bg-emerald-50 text-emerald-600"
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {formatPercent(onTimeRate, 1)}
            </span>
            {onTimeRate !== null && (
              <span className="text-sm text-slate-500">On-Time</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {tasksLateCount !== null
              ? `${tasksLateCount} ${
                  tasksLateCount === 1 ? 'task' : 'tasks'
                } slipped past due`
              : 'No qualifying deadline evidence in period'}
          </p>
        </KpiCard>

        {/* Card 3: Review SLA */}
        <KpiCard
          title="Review SLA"
          icon={Clock}
          iconBgClass="bg-purple-50 text-purple-600"
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {reviewSlaHours !== null ? formatHours(reviewSlaHours) : 'Unavailable'}
            </span>
            {reviewSlaHours !== null && (
              <span className="text-sm text-slate-500">Hours turnaround</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">Your average review time</p>
        </KpiCard>

        {/* Card 4: Submission quality */}
        <KpiCard
          title="Submission quality"
          icon={BadgeCheck}
          iconBgClass="bg-amber-50 text-amber-600"
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {formatPercent(submissionQualityRate, 1)}
            </span>
            {submissionQualityRate !== null && (
              <span className="text-sm text-slate-500">First-Pass</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            Deliverables approved first time
          </p>
        </KpiCard>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left (2/3 width): Team worker leaderboard + optional Team Goals analytics */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Team worker leaderboard
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Task distribution and turnaround hours per contributor
              </p>
            </div>

            {workerRows.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-500">
                No active team contributors found for this stream.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                      <th className="px-6 py-3">Worker</th>
                      <th className="px-4 py-3 text-right">Assigned</th>
                      <th className="px-4 py-3 text-right">
                        Completed ({periodOption.shortLabel})
                      </th>
                      <th className="px-4 py-3 text-right">In progress</th>
                      <th className="px-6 py-3 text-right">Avg turnaround (h)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {workerRows.map((worker, idx) => (
                      <tr
                        key={worker.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                                AVATAR_TONES[idx % AVATAR_TONES.length]
                              }`}
                            >
                              {worker.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">
                                {worker.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {worker.role}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                          {worker.assigned !== null ? worker.assigned : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-emerald-600">
                          {worker.completed !== null ? worker.completed : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-blue-600">
                          {worker.inProgress !== null ? worker.inProgress : '—'}
                        </td>
                        <td className="px-6 py-3.5 text-right font-medium text-slate-700">
                          {worker.avgTurnaround !== null
                            ? formatHours(worker.avgTurnaround)
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PRD 14.9 — Team Goal Analytics (rendered when backend provides goal_summary / goal_analytics) */}
          {(goalSummary || goalAnalytics.length > 0) && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Target size={16} className="text-blue-600" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Team goals analytics
                    </h3>
                    <p className="text-xs text-slate-500">
                      Direct task completion, live elapsed time, and health per goal
                    </p>
                  </div>
                </div>

                {goalSummary && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span>
                      Achieved:{' '}
                      <strong className="text-slate-900">
                        {goalSummary.achieved_goals ?? 0}/{goalSummary.total_goals ?? 0}
                      </strong>
                    </span>
                    <span>
                      Goal completion:{' '}
                      <strong className="text-slate-900">
                        {formatPercent(goalSummary.task_completion_percent)}
                      </strong>
                    </span>
                    {isFiniteNumber(goalSummary.tasks_outside_goals) && (
                      <span className="text-slate-500">
                        {goalSummary.tasks_outside_goals} tasks outside goals
                      </span>
                    )}
                  </div>
                )}
              </div>

              {goalAnalytics.length === 0 ? (
                <div className="px-6 py-8 text-center text-xs text-slate-500">
                  No team goals defined yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Goal</th>
                        <th className="px-4 py-3">Time used</th>
                        <th className="px-4 py-3 text-right">Task completion</th>
                        <th className="px-6 py-3 text-right">Health</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {goalAnalytics.map((goal, idx) => {
                        const gTimeBar = computeObjectiveTimeBar(goal?.schedule, nowMs);
                        return (
                          <tr key={goal?.goal_id || idx} className="hover:bg-slate-50/70">
                            <td className="px-6 py-3">
                              <p className="font-medium text-slate-900">{goal?.title}</p>
                              {goal?.schedule?.due_at && (
                                <p className="text-xs text-slate-400">
                                  Due {formatShortDate(goal.schedule.due_at, true)}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      gTimeBar.isOverrun ? 'bg-red-500' : 'bg-[#2255D7]'
                                    }`}
                                    style={{ width: `${gTimeBar.trackWidth}%` }}
                                  />
                                </div>
                                <span
                                  className={`text-xs font-semibold ${
                                    gTimeBar.isOverrun ? 'text-red-600' : 'text-slate-700'
                                  }`}
                                >
                                  {formatPercent(gTimeBar.percent)}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-slate-800">
                              {formatPercent(goal?.task_completion_percent)}
                            </td>
                            <td className="px-6 py-3 text-right">
                              <HealthBadge healthState={goal?.health_state} variant="soft" />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right (1/3 width): Stream health + Lead review SLA */}
        <div className="space-y-5">
          {/* Stream health card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Stream health
            </h3>

            <div className="divide-y divide-slate-100">
              <div className="flex items-center justify-between py-3 first:pt-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                    <Link2 size={15} />
                  </div>
                  <span className="text-sm text-slate-700">Active blockers</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {activeBlockersCount}
                </span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                    <Hourglass size={15} />
                  </div>
                  <span className="text-sm text-slate-700">Pending reviews</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {pendingReviewsCount}
                </span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                    <AlarmClock size={15} />
                  </div>
                  <span className="text-sm text-slate-700">Late tasks</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {tasksLateCount !== null ? tasksLateCount : '—'}
                </span>
              </div>

              {returnedCount > 0 && (
                <div className="flex items-center justify-between py-3 last:pb-1">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center">
                      <RotateCcw size={15} />
                    </div>
                    <span className="text-sm text-slate-700">Returned items</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {returnedCount}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Lead review SLA gauge card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h3 className="text-sm font-semibold text-slate-900">
              Lead review SLA
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-2">
              Your turnaround vs. the project target
            </p>
            <ReviewSlaGauge
              averageHours={reviewSlaHours}
              targetHours={reviewTargetHours}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamLeadAnalytics;
