import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import RoleBasedAnalytics from '../../../Components/Analytics/RoleBasedAnalytics';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';

const AnalyticsComponent = ({ project, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id || routeId || sessionStorage.getItem('PROJECT_ID');
  const analyticsEndpoint = projectId
    ? `analytics?scope=project&project_id=${encodeURIComponent(projectId)}`
    : null;

  const { responseData, isLoading } = useAxiosGetRequest(analyticsEndpoint);

  const mergedEntity = useMemo(() => {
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
    <RoleBasedAnalytics
      entity={mergedEntity}
      fallbackAudience="project_lead"
      endpointBase={analyticsEndpoint}
      extractEntity={(data) => {
        const analyticsPayload = data?.analytics || data?.project || data;
        return {
          ...(project || {}),
          ...(analyticsPayload && typeof analyticsPayload === 'object' ? analyticsPayload : {}),
          position: data?.position ?? project?.position,
          analytics: {
            ...(project?.analytics || {}),
            ...(analyticsPayload && typeof analyticsPayload === 'object' ? analyticsPayload : {}),
          },
        };
      }}
      onViewDetails={onViewDetails}
      isLoading={isLoading}
    />
  );
};

export default AnalyticsComponent;
