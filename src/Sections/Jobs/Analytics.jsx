import React, { useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import RoleBasedAnalytics from '../../Components/Analytics/RoleBasedAnalytics';
import {
  extractApiErrorMessage,
  hasAnalyticsMetrics,
} from '../../utils/analytics/metrics';

const AnalyticsComponent = ({ project = null, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId =
    project?.project_id || project?.id || routeId || sessionStorage.getItem('JOB_ID');
  const teamId =
    project?.team_id ??
    project?.teams?.[0]?.team_id ??
    project?.teams?.[0]?.id ??
    null;

  const teamEndpoint = teamId
    ? `analytics?scope=team&team_id=${encodeURIComponent(teamId)}`
    : null;
  const projectEndpoint = projectId
    ? `analytics?project_id=${encodeURIComponent(projectId)}`
    : null;

  const {
    responseData: teamRes,
    errorMessage: teamError,
    isLoading: isTeamLoading,
    refetch: refetchTeam,
  } = useAxiosGetRequest(teamEndpoint);

  const teamErrorMsg = extractApiErrorMessage(teamError);
  const teamHasMetrics = hasAnalyticsMetrics(teamRes?.analytics);

  const shouldFetchProjectFallback =
    Boolean(projectEndpoint) &&
    (!teamEndpoint ||
      (!isTeamLoading && (Boolean(teamErrorMsg) || (teamRes && !teamHasMetrics))));

  const {
    responseData: projectRes,
    errorMessage: projectError,
    isLoading: isProjectLoading,
    refetch: refetchProject,
  } = useAxiosGetRequest(shouldFetchProjectFallback ? projectEndpoint : null);

  const projectErrorMsg = extractApiErrorMessage(projectError);
  const projectHasMetrics = hasAnalyticsMetrics(projectRes?.analytics);

  const responseData = teamHasMetrics
    ? teamRes
    : projectHasMetrics
    ? projectRes
    : teamRes || projectRes;

  const activeEndpoint = teamHasMetrics
    ? teamEndpoint
    : projectHasMetrics
    ? projectEndpoint
    : teamEndpoint || projectEndpoint;

  const activeErrorMsg =
    teamHasMetrics || projectHasMetrics
      ? null
      : teamErrorMsg || projectErrorMsg || null;

  const handleRetry = useCallback(() => {
    if (teamEndpoint) refetchTeam();
    if (shouldFetchProjectFallback) refetchProject();
  }, [teamEndpoint, shouldFetchProjectFallback, refetchTeam, refetchProject]);

  const activeEntity = useMemo(() => {
    const backendAnalytics = responseData?.analytics;
    if (!project && !backendAnalytics) return null;
    return {
      ...(project || {}),
      ...(backendAnalytics && typeof backendAnalytics === 'object' ? backendAnalytics : {}),
      id: project?.id ?? projectId,
      position: responseData?.position ?? project?.position,
      analytics: {
        ...(project?.analytics || {}),
        ...(backendAnalytics && typeof backendAnalytics === 'object' ? backendAnalytics : {}),
      },
    };
  }, [project, projectId, responseData]);

  return (
    <div className="w-full bg-[#F9FAFB]">
      <RoleBasedAnalytics
        entity={activeEntity}
        fallbackAudience="worker"
        endpointBase={activeEndpoint}
        extractEntity={(data) => {
          const payload = data?.analytics || data?.job || data?.project || data;
          return {
            ...(project || {}),
            ...(payload && typeof payload === 'object' ? payload : {}),
            position: data?.position ?? project?.position,
            analytics: {
              ...(project?.analytics || {}),
              ...(payload && typeof payload === 'object' ? payload : {}),
            },
          };
        }}
        onViewDetails={onViewDetails}
        isLoading={isTeamLoading || isProjectLoading}
        error={activeErrorMsg}
        onRetry={handleRetry}
      />
    </div>
  );
};

export default AnalyticsComponent;
