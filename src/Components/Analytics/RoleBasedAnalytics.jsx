import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import useAxiosPrivate from '../axios/useAxiosPrivate';
import useGetAuth from '../../utils/useGetAuth';
import OrgProjectLeadAnalytics from './OrgProjectLeadAnalytics';
import TeamLeadAnalytics from './TeamLeadAnalytics';
import WorkerAnalytics from './WorkerAnalytics';
import { AnalyticsEmptyState } from './AnalyticsShared';
import {
  buildLookbackQuery,
  extractApiErrorMessage,
  resolveAnalyticsAudience,
} from '../../utils/analytics/metrics';

/**
 * Audience-aware Analytics orchestrator.
 * Automatically renders the authorized screen for:
 * - Screen 1: Org Admin / Project Lead (OrgProjectLeadAnalytics)
 * - Screen 2: Team Lead (TeamLeadAnalytics)
 * - Screen 3: Worker (WorkerAnalytics)
 *
 * Also handles lookback period refetching (`period_days` / `all_time=true`, PRD 14.2).
 */
const RoleBasedAnalytics = ({
  entity,
  fallbackAudience = 'project_lead',
  endpointBase = null,
  extractEntity = (data) => data?.project || data?.job || data?.team || data,
  onViewDetails,
  isLoading = false,
  error = null,
  onRetry = null,
}) => {
  const axiosPrivate = useAxiosPrivate();
  const getAuth = useGetAuth();

  const [periodEntity, setPeriodEntity] = useState(null);
  const [lookback, setLookback] = useState('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lookbackError, setLookbackError] = useState(null);

  // Reset cached period override whenever the parent entity identity changes
  useEffect(() => {
    setPeriodEntity(null);
    setLookbackError(null);
  }, [entity?.id, endpointBase]);

  const activeEntity = periodEntity || entity;
  const authData = useMemo(() => getAuth(), [getAuth]);

  const audience = useMemo(
    () => resolveAnalyticsAudience(activeEntity, authData, fallbackAudience),
    [activeEntity, authData, fallbackAudience]
  );

  // Default Team Lead lookback aligns to 30d (PRD 14.2 default) and switches smoothly on user selection
  const handleLookbackChange = useCallback(
    async (nextLookback) => {
      setLookback(nextLookback);
      if (!endpointBase) return;

      setIsRefreshing(true);
      setLookbackError(null);
      try {
        const query = buildLookbackQuery(nextLookback);
        const separator = endpointBase.includes('?') ? '&' : '?';
        const response = await axiosPrivate.get(`${endpointBase}${separator}${query}`);
        if (response?.status === 200 && response?.data) {
          const updated = extractEntity(response.data);
          if (updated && typeof updated === 'object') {
            setPeriodEntity(updated);
          }
        }
      } catch (err) {
        setLookbackError(
          extractApiErrorMessage(err) || 'Failed to refresh analytics for the selected period.'
        );
      } finally {
        setIsRefreshing(false);
      }
    },
    [axiosPrivate, endpointBase, extractEntity]
  );

  const activeError =
    lookbackError ||
    (typeof error === 'string' && error.trim() ? error.trim() : extractApiErrorMessage(error));

  const handleRetryAction = useCallback(() => {
    if (lookbackError) {
      handleLookbackChange(lookback);
      return;
    }
    onRetry?.();
  }, [lookbackError, handleLookbackChange, lookback, onRetry]);

  if (isLoading && !activeEntity) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-[#2255D7] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!activeEntity) {
    if (activeError) {
      return (
        <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
          <AlertCircle className="w-9 h-9 text-red-500 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-slate-800">Unable to load analytics</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">{activeError}</p>
          {(onRetry || lookbackError) && (
            <button
              type="button"
              onClick={handleRetryAction}
              disabled={isRefreshing || isLoading}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#2255D7] text-white rounded-lg text-xs font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={14} className={isRefreshing || isLoading ? 'animate-spin' : ''} />
              Retry
            </button>
          )}
        </div>
      );
    }
    return (
      <AnalyticsEmptyState
        title="No analytics data available"
        description="Analytics metrics will appear once project or team records finish loading."
      />
    );
  }

  const renderScreen = () => {
    if (audience === 'team_lead') {
      return (
        <TeamLeadAnalytics
          team={activeEntity}
          lookback={lookback}
          onLookbackChange={handleLookbackChange}
          isRefreshing={isRefreshing}
        />
      );
    }

    if (audience === 'worker') {
      return (
        <WorkerAnalytics
          project={activeEntity}
          onViewDetails={onViewDetails}
        />
      );
    }

    return (
      <OrgProjectLeadAnalytics
        project={activeEntity}
        lookback={lookback}
        onLookbackChange={handleLookbackChange}
        isRefreshing={isRefreshing}
        isOversightOnly={audience === 'org_admin'}
      />
    );
  };

  if (!activeError) {
    return renderScreen();
  }

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-amber-900">
          <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
          <span>
            Live analytics could not be retrieved: <strong>{activeError}</strong>
          </span>
        </div>
        {(onRetry || lookbackError) && (
          <button
            type="button"
            onClick={handleRetryAction}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-amber-300 text-amber-900 rounded-lg text-xs font-medium hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={13} className={isRefreshing || isLoading ? 'animate-spin' : ''} />
            Retry
          </button>
        )}
      </div>
      {renderScreen()}
    </div>
  );
};

export default RoleBasedAnalytics;
