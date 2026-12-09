import React from 'react';
import { ChevronDown } from 'lucide-react';
import {
  LOOKBACK_OPTIONS,
  getHealthMeta,
  isFiniteNumber,
} from '../../utils/analytics/metrics';

/**
 * Shared KPI card matching the clean white rounded-2xl Figma card pattern.
 */
export const KpiCard = ({
  title,
  icon: Icon,
  iconBgClass = 'bg-blue-50 text-blue-600',
  children,
  footer,
}) => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between min-h-[142px]">
    <div className="flex items-start justify-between gap-3">
      <p className="text-xs font-medium text-slate-500">{title}</p>
      {Icon && (
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBgClass}`}
        >
          <Icon size={16} strokeWidth={2} />
        </div>
      )}
    </div>
    <div className="mt-3">{children}</div>
    {footer && <div className="mt-3">{footer}</div>}
  </div>
);

/**
 * Objective health pill badge supporting dark (Project Lead Risk card) and soft (Worker / table) variants.
 */
export const HealthBadge = ({ healthState, variant = 'soft', className = '' }) => {
  const meta = getHealthMeta(healthState);
  const styleClass = variant === 'dark' ? meta.darkPillClass : meta.softPillClass;
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold leading-none ${styleClass} ${className}`}
    >
      {meta.label}
    </span>
  );
};

/**
 * Reporting lookback selector (PRD 14.2: 7d, 30d default, 90d, all_time=true).
 */
export const LookbackSelect = ({ value, onChange, disabled = false }) => {
  const activeOption =
    LOOKBACK_OPTIONS.find((opt) => opt.id === value) || LOOKBACK_OPTIONS[1];

  return (
    <div className="relative inline-flex items-center">
      <label className="sr-only" htmlFor="analytics-lookback-select">
        Reporting Lookback Period
      </label>
      <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 hover:border-slate-300 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <span className="text-slate-400 mr-1.5">Lookback:</span>
        <select
          id="analytics-lookback-select"
          value={activeOption.id}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          className="appearance-none bg-transparent pr-5 font-semibold text-slate-800 focus:outline-none cursor-pointer disabled:cursor-not-allowed"
        >
          {LOOKBACK_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-2.5 text-slate-400"
        />
      </div>
    </div>
  );
};

/**
 * Circular donut progress ring used on Worker Project Aggregate card.
 */
export const RingProgress = ({
  percent,
  size = 116,
  strokeWidth = 10,
  trackColor = '#E2E8F0',
  fillColor = '#2563EB',
  subLabel = 'complete',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const hasValue = isFiniteNumber(percent);
  const clamped = hasValue ? Math.min(Math.max(percent, 0), 100) : 0;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {hasValue && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={fillColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span
          className={`font-bold text-slate-900 leading-tight ${
            hasValue ? 'text-xl' : 'text-xs text-slate-500'
          }`}
        >
          {hasValue ? `${Math.round(percent)}%` : 'Unavailable'}
        </span>
        {hasValue && (
          <span className="text-[11px] text-slate-500 mt-0.5">{subLabel}</span>
        )}
      </div>
    </div>
  );
};

/**
 * Semi-circle gauge for Lead Review SLA vs. configured backend target (PRD 14.8).
 * Never hardcodes an illustrative 24h target.
 */
export const ReviewSlaGauge = ({ averageHours, targetHours }) => {
  const hasAverage = isFiniteNumber(averageHours);
  const hasTarget = isFiniteNumber(targetHours) && targetHours > 0;
  const ratioPercent =
    hasAverage && hasTarget ? (averageHours / targetHours) * 100 : null;
  const clampedArc =
    ratioPercent !== null ? Math.min(Math.max(ratioPercent, 0), 100) : 0;

  // Color shifts based on SLA utilization against configured target
  let strokeColor = '#10B981';
  if (ratioPercent !== null) {
    if (ratioPercent > 100) strokeColor = '#EF4444';
    else if (ratioPercent >= 80) strokeColor = '#F59E0B';
  }

  const radius = 64;
  const semiCircumference = Math.PI * radius;
  const dashOffset = semiCircumference - (clampedArc / 100) * semiCircumference;

  return (
    <div className="flex flex-col items-center pt-2">
      <div className="relative w-44 h-24 flex items-end justify-center overflow-hidden">
        <svg viewBox="0 0 160 90" className="w-44 h-24">
          <path
            d="M 16 80 A 64 64 0 0 1 144 80"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {ratioPercent !== null && (
            <path
              d="M 16 80 A 64 64 0 0 1 144 80"
              fill="none"
              stroke={strokeColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={semiCircumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          )}
        </svg>
        <div className="absolute bottom-1 flex flex-col items-center">
          <span className="text-xl font-bold text-slate-900 leading-none">
            {hasAverage ? `${averageHours.toFixed(1)}h` : 'Unavailable'}
          </span>
          <span className="text-[11px] text-slate-500 mt-1">
            {hasTarget ? `Target: ${targetHours}h` : 'Target not configured'}
          </span>
        </div>
      </div>

      <div className="w-full flex items-center justify-between text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
        <span>Target utilization</span>
        <span
          className={`font-semibold ${
            ratioPercent === null
              ? 'text-slate-400'
              : ratioPercent > 100
              ? 'text-red-600'
              : 'text-emerald-600'
          }`}
        >
          {ratioPercent !== null ? `${Math.round(ratioPercent)}%` : 'Unavailable'}
        </span>
      </div>
    </div>
  );
};

/**
 * Clean empty/unavailable panel for analytics sections.
 */
export const AnalyticsEmptyState = ({ title, description }) => (
  <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
    <p className="text-sm font-semibold text-slate-700">{title}</p>
    {description && (
      <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">{description}</p>
    )}
  </div>
);
