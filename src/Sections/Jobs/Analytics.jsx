import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import RoleBasedAnalytics from '../../Components/Analytics/RoleBasedAnalytics';

const AnalyticsComponent = ({ project = null, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId =
    project?.project_id || project?.id || routeId || sessionStorage.getItem('JOB_ID');
  const teamId = project?.team_id || null;

  const analyticsEndpoint = teamId
    ? `analytics?scope=team&team_id=${encodeURIComponent(teamId)}`
    : projectId
    ? `analytics?project_id=${encodeURIComponent(projectId)}`
    : null;

  const { responseData, isLoading } = useAxiosGetRequest(analyticsEndpoint);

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
        endpointBase={analyticsEndpoint}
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
        isLoading={isLoading}
      />
    </div>
  );
};

export default AnalyticsComponent;
