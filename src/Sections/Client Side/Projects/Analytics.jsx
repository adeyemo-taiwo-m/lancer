import React from 'react';
import { useParams } from 'react-router-dom';
import RoleBasedAnalytics from '../../../Components/Analytics/RoleBasedAnalytics';

const AnalyticsComponent = ({ project, onViewDetails }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id || routeId || sessionStorage.getItem('PROJECT_ID');

  return (
    <RoleBasedAnalytics
      entity={project}
      fallbackAudience="project_lead"
      endpointBase={projectId ? `projects/${projectId}` : null}
      extractEntity={(data) => data?.project || data}
      onViewDetails={onViewDetails}
    />
  );
};

export default AnalyticsComponent;
