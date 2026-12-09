import React, { useCallback, useEffect, useMemo, useState } from 'react';
import useAxiosPrivate from '../axios/useAxiosPrivate';
import useGetAuth from '../../utils/useGetAuth';
import OrgProjectLeadAnalytics from './OrgProjectLeadAnalytics';
import TeamLeadAnalytics from './TeamLeadAnalytics';
import WorkerAnalytics from './WorkerAnalytics';
import { AnalyticsEmptyState } from './AnalyticsShared';
import {
  buildLookbackQuery,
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
}) => {
  const axiosPrivate = useAxiosPrivate();
  const getAuth = useGetAuth();

  const [periodEntity, setPeriodEntity] = useState(null);
  const [lookback, setLookback] = useState('30d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Reset cached period override whenever the parent entity identity changes
  useEffect(() => {
    setPeriodEntity(null);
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
      } catch {
        // Keep currently loaded entity if backend endpoint does not accept period query yet
      } finally {
        setIsRefreshing(false);
      }
    },
    [axiosPrivate, endpointBase, extractEntity]
  );

  if (isLoading && !activeEntity) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-[#2255D7] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!activeEntity) {
    return (
      <AnalyticsEmptyState
        title="No analytics data available"
        description="Analytics metrics will appear once project or team records finish loading."
      />
    );
  }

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

export default RoleBasedAnalytics;
