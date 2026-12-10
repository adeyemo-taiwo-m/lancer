import { useMemo } from 'react';
import useAxiosGetRequest from './services/useAxiosGetRequest';
import { extractProjectsFromResponses } from '../utils/api/projectAdapters';

const useJobs = () => {
  const { responseData, isLoading, errorMessage, refetch } =
    useAxiosGetRequest('projects/summary_cards');

  const jobs = useMemo(() => {
    const projects = extractProjectsFromResponses(responseData, null);
    return projects.map((p) => ({
      ...p,
      job_title: p.job_title || p.project_title || p.title,
    }));
  }, [responseData]);

  return { jobs, loading: isLoading, errorMessage, refetch };
};

export default useJobs;