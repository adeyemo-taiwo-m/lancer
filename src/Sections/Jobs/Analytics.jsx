import React from 'react';
import { useParams } from 'react-router-dom';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import RoleBasedAnalytics from '../../Components/Analytics/RoleBasedAnalytics';

const AnalyticsComponent = ({ project = null, onViewDetails }) => {
  const { id: routeId } = useParams();
  const jobId = project?.id || routeId || sessionStorage.getItem('JOB_ID');

  const { responseData: jobResponse, isLoading } = useAxiosGetRequest(
    !project && jobId ? `jobs/${jobId}` : null
  );

  const activeJob = project || jobResponse?.job || null;

  return (
    <div className="w-full bg-[#F9FAFB]">
      <RoleBasedAnalytics
        entity={activeJob}
        fallbackAudience="worker"
        endpointBase={jobId ? `jobs/${jobId}` : null}
        extractEntity={(data) => data?.job || data}
        onViewDetails={onViewDetails}
        isLoading={isLoading}
      />
    </div>
  );
};

export default AnalyticsComponent;
