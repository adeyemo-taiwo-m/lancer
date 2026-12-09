import React, { useMemo } from 'react';
import {
  TrendingUp,
  ListTodo,
  Calendar,
  AlertTriangle,
  CheckSquare,
  Clock,
  MoreHorizontal,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { KpiCard, HealthBadge, RingProgress } from './AnalyticsShared';
import {
  computeObjectiveTimeBar,
  computeRelativeActivity,
  computeRelativeDeadline,
  extractTaskDistribution,
  formatHours,
  formatPercent,
  formatShortDate,
  getHealthMeta,
  isFiniteNumber,
  useLiveServerClock,
} from '../../utils/analytics/metrics';

/**
 * Screen 3 — ANALYTICS FOR WORKER
 * Implements Figma design + PRD Chapter 14 (Sections 14.2, 14.3, 14.7, 14.8, 14.10, 14.11, 14.12).
 *
 * Key constitutional safeguards:
 * - Keeps personal completion separate from authorized project aggregate completion.
 * - Open queue counts to-do, in-progress, blocked, returned; submitted is shown separately as awaiting review.
 * - Next deadline uses backend absolute date + edge-computed live relative label (never silently discarding overdue work).
 * - Objective time bar uses PD-14-01 edge computation (uncapped label, null => Unavailable) instead of fabricated active labor hours.
 * - Weekly activity uses backend dated UTC calendar buckets only (never reconstructed from current status counts).
 */
const WorkerAnalytics = ({
  project,
  onViewDetails,
}) => {
  const analytics = useMemo(() => project?.analytics || {}, [project?.analytics]);
  const projectAggregate = analytics?.project_summary || project?.project || project || {};
  const projectSchedule =
    projectAggregate?.analytics?.schedule ||
    analytics?.project_schedule ||
    analytics?.schedule ||
    project?.schedule ||
    null;

  const nowMs = useLiveServerClock(
    projectSchedule?.server_now || analytics?.server_now || analytics?.computed_at
  );

  // Personal task distribution (own tasks)
  const ownTaskDist = useMemo(
    () => extractTaskDistribution(analytics?.personal || analytics, project?.tasks),
    [analytics, project?.tasks]
  );

  // Personal task completion % (null => Unavailable, PRD 14.7)
  const personalCompletionPercent = useMemo(() => {
    if (isFiniteNumber(analytics?.personal_completion_percent)) {
      return analytics.personal_completion_percent;
    }
    if (isFiniteNumber(analytics?.personal?.task_completion_percent)) {
      return analytics.personal.task_completion_percent;
    }
    if (ownTaskDist.totalTasks > 0) {
      return (ownTaskDist.counts.completed / ownTaskDist.totalTasks) * 100;
    }
    return null;
  }, [analytics, ownTaskDist]);

  // Next deadline (earliest valid deadline among applicable unfinished work, including overdue — PRD 14.7)
  const nextDeadlineIso = useMemo(() => {
    if (analytics?.next_deadline) return analytics.next_deadline;
    if (analytics?.personal?.next_deadline) return analytics.personal.next_deadline;

    // Fallback: inspect unfinished tasks if backend didn't attach explicit next_deadline
    if (Array.isArray(project?.tasks)) {
      const unfinishedDates = project.tasks
        .filter((t) => {
          const st = String(t?.status || '').toLowerCase();
          return st !== 'completed' && st !== 'archived';
        })
        .map((t) => t?.due_at || t?.due_date || t?.deadline)
        .filter((d) => d && Number.isFinite(Date.parse(d)))
        .sort((a, b) => Date.parse(a) - Date.parse(b));
      if (unfinishedDates.length > 0) return unfinishedDates[0];
    }
    return null;
  }, [analytics, project?.tasks]);

  const nextDeadlineAbsolute = formatShortDate(nextDeadlineIso);
  const nextDeadlineRelative = useMemo(
    () => (nextDeadlineIso ? computeRelativeDeadline(nextDeadlineIso, nowMs) : null),
    [nextDeadlineIso, nowMs]
  );

  // Risk level / objective health (strictly backend-precomputed, PRD 14.4)
  const healthState =
    analytics?.health_state ??
    projectAggregate?.analytics?.health_state ??
    project?.health_state ??
    null;
  const healthMeta = getHealthMeta(healthState);
  const healthReason =
    analytics?.health_reason ||
    projectAggregate?.analytics?.health_reason ||
    (healthMeta.key === 'on-track'
      ? "You're pacing ahead of plan"
      : healthMeta.key === 'at-risk'
      ? 'Attention needed to stay on schedule'
      : healthMeta.key === 'overdue'
      ? 'Schedule deadline has passed'
      : healthMeta.key === 'completed'
      ? 'Objective completed'
      : 'Health assessment unavailable');

  // Authorized project aggregate metrics (left bottom card, PRD 14.7)
  const projectTitle =
    projectAggregate?.project_title ||
    project?.project_title ||
    project?.job_title ||
    'Project Summary';
  const projectSubtitle =
    projectAggregate?.workspace_name ||
    project?.workspace_name ||
    'Client Project';

  const projAnalytics = projectAggregate?.analytics || analytics;
  const projCompletedTasks = isFiniteNumber(projAnalytics?.completed_tasks)
    ? projAnalytics.completed_tasks
    : isFiniteNumber(projAnalytics?.task_status_counts?.completed)
    ? projAnalytics.task_status_counts.completed
    : ownTaskDist.counts.completed;
  const projTotalTasks = isFiniteNumber(projAnalytics?.total_tasks)
    ? projAnalytics.total_tasks
    : ownTaskDist.totalTasks;
  const projTaskCompletionPercent = isFiniteNumber(
    projAnalytics?.task_completion_percent
  )
    ? projAnalytics.task_completion_percent
    : isFiniteNumber(projAnalytics?.completion_percent)
    ? projAnalytics.completion_percent
    : projTotalTasks > 0
    ? (projCompletedTasks / projTotalTasks) * 100
    : null;

  // Edge-computed objective time bar for project card (PRD 14.3 & 14.7 — never fabricated hours!)
  const projectTimeBar = useMemo(
    () => computeObjectiveTimeBar(projectSchedule, nowMs),
    [projectSchedule, nowMs]
  );

  // Personal average task turnaround hours (PRD 14.8 & 14.11)
  const personalAvgTurnaround = isFiniteNumber(
    analytics?.personal_avg_cycle_time_hours
  )
    ? analytics.personal_avg_cycle_time_hours
    : isFiniteNumber(analytics?.avg_cycle_time_hours)
    ? analytics.avg_cycle_time_hours
    : null;

  // Live relative last activity (PRD 14.10)
  const lastActivityIso =
    analytics?.last_activity_at ||
    project?.last_activity_at ||
    analytics?.computed_at ||
    null;
  const lastActivityLabel = useMemo(
    () => computeRelativeActivity(lastActivityIso, nowMs),
    [lastActivityIso, nowMs]
  );

  // Weekly activity: 7 dated UTC calendar buckets from backend (PRD 14.2 & 14.7)
  const weeklyData = useMemo(() => {
    const rawBuckets =
      analytics?.weekly_activity || analytics?.personal?.weekly_activity;
    if (!Array.isArray(rawBuckets) || rawBuckets.length === 0) return null;

    return rawBuckets.map((bucket, idx) => {
      const dateStr = bucket?.date || bucket?.bucket_date || null;
      let dayLabel = bucket?.day || bucket?.label;
      if (!dayLabel && dateStr && Number.isFinite(Date.parse(dateStr))) {
        dayLabel = new Date(dateStr).toLocaleDateString('en-US', {
          weekday: 'short',
          timeZone: 'UTC',
        });
      }
      const count = Number(
        bucket?.completed ?? bucket?.count ?? bucket?.tasks_completed ?? 0
      );
      return {
        key: dateStr || idx,
        day: dayLabel || `D${idx + 1}`,
        date: dateStr,
        count: Number.isFinite(count) ? count : 0,
      };
    });
  }, [analytics]);

  const weeklyTotal = useMemo(() => {
    if (!weeklyData) return null;
    return weeklyData.reduce((sum, d) => sum + d.count, 0);
  }, [weeklyData]);

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Personal completion */}
        <KpiCard
          title="Personal completion"
          icon={TrendingUp}
          iconBgClass="bg-blue-50 text-blue-600"
          footer={
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2255D7] rounded-full transition-all duration-500"
                style={{
                  width: isFiniteNumber(personalCompletionPercent)
                    ? `${Math.min(Math.max(personalCompletionPercent, 0), 100)}%`
                    : '0%',
                }}
              />
            </div>
          }
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {formatPercent(personalCompletionPercent)}
            </span>
            {isFiniteNumber(personalCompletionPercent) && (
              <span className="text-sm text-slate-500">Completed</span>
            )}
          </div>
        </KpiCard>

        {/* Card 2: Tasks status (open queue separate from awaiting review per PRD 14.7) */}
        <KpiCard
          title="Tasks status"
          icon={ListTodo}
          iconBgClass="bg-purple-50 text-purple-600"
        >
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-bold tracking-tight text-slate-900">
              {ownTaskDist.counts.completed}/{ownTaskDist.totalTasks}
            </span>
            <span className="text-sm text-slate-500">Completed</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {ownTaskDist.openQueueCount} still open
            {ownTaskDist.counts.submitted > 0 && (
              <span> · {ownTaskDist.counts.submitted} awaiting review</span>
            )}
          </p>
        </KpiCard>

        {/* Card 3: Next deadline (backend absolute date + edge-computed live relative pill) */}
        <KpiCard
          title="Next deadline"
          icon={Calendar}
          iconBgClass="bg-amber-50 text-amber-600"
        >
          <div className="text-3xl font-bold tracking-tight text-slate-900">
            {nextDeadlineAbsolute || 'None'}
          </div>
          <div className="mt-2">
            {nextDeadlineRelative ? (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  nextDeadlineRelative.isOverdue
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {nextDeadlineRelative.label}
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                No upcoming task deadlines
              </span>
            )}
          </div>
        </KpiCard>

        {/* Card 4: Risk level */}
        <KpiCard
          title="Risk level"
          icon={AlertTriangle}
          iconBgClass="bg-emerald-50 text-emerald-600"
        >
          <div className="pt-0.5">
            <HealthBadge healthState={healthState} variant="soft" />
          </div>
          <p className="text-xs text-slate-500 mt-2.5 line-clamp-2">
            {healthReason}
          </p>
        </KpiCard>
      </div>

      {/* Main 2-Column Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Authorized Project Aggregate Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            {/* Card header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {projectTitle}
                  </h3>
                  <HealthBadge healthState={healthState} variant="soft" />
                </div>
                <p className="text-xs text-slate-500 mt-1">{projectSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => onViewDetails?.()}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="Project details"
              >
                <MoreHorizontal size={18} />
              </button>
            </div>

            {/* Ring + Project Task & Objective Time Bars */}
            <div className="flex flex-col sm:flex-row items-center gap-6 mt-6">
              <RingProgress
                percent={projTaskCompletionPercent}
                subLabel="complete"
              />

              <div className="flex-1 w-full space-y-5">
                {/* Project tasks bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <CheckSquare size={14} className="text-slate-400" />
                      Tasks
                    </span>
                    <span className="font-semibold text-slate-700">
                      {projCompletedTasks}/{projTotalTasks}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                      style={{
                        width: isFiniteNumber(projTaskCompletionPercent)
                          ? `${Math.min(Math.max(projTaskCompletionPercent, 0), 100)}%`
                          : '0%',
                      }}
                    />
                  </div>
                </div>

                {/* Objective time elapsed bar (edge-computed PD-14-01, uncapped label) */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <Clock size={14} className="text-slate-400" />
                      Time elapsed
                    </span>
                    <span
                      className={`font-semibold ${
                        projectTimeBar.percent === null
                          ? 'text-slate-400'
                          : projectTimeBar.isOverrun
                          ? 'text-red-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {formatPercent(projectTimeBar.percent)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        projectTimeBar.isOverrun ? 'bg-red-500' : 'bg-violet-500'
                      }`}
                      style={{ width: `${projectTimeBar.trackWidth}%` }}
                    />
                  </div>
                  {personalAvgTurnaround !== null && (
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Avg task turnaround: {formatHours(personalAvgTurnaround)}h
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar size={14} className="text-slate-400" />
              Last active: {lastActivityLabel}
            </span>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="inline-flex items-center gap-1 font-semibold text-[#2255D7] hover:text-blue-800 transition-colors cursor-pointer"
              >
                View Details
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Right: Weekly Activity Bar Chart (7 dated UTC buckets, PRD 14.2 & 14.7) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Weekly activity
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Task completions over the last 7 days (UTC)
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-slate-900 leading-none">
                {weeklyTotal !== null ? weeklyTotal : '—'}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">items completed</p>
            </div>
          </div>

          <div className="h-52 mt-5 w-full">
            {weeklyData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyData}
                  margin={{ top: 8, right: 4, left: 4, bottom: 0 }}
                >
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    dy={6}
                  />
                  <Tooltip
                    cursor={{ fill: '#F1F5F9', radius: 6 }}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      padding: '8px 12px',
                    }}
                    labelStyle={{ color: '#94A3B8', marginBottom: '2px' }}
                    formatter={(val) => [`${val} completed`, 'Items']}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date || payload?.[0]?.payload?.day || ''
                    }
                  />
                  <Bar
                    dataKey="count"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                    minPointSize={3}
                  >
                    {weeklyData.map((entry, idx) => (
                      <Cell
                        key={entry.key || idx}
                        fill={entry.count > 0 ? '#2563EB' : '#E2E8F0'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center px-6 text-center">
                <p className="text-xs font-semibold text-slate-600">
                  Weekly activity unavailable
                </p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                  Dated completion history will appear here once backend weekly activity buckets are available.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerAnalytics;
