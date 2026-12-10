import { useMemo } from 'react';
import useAxiosGetRequest from './services/useAxiosGetRequest';
import { extractProjectsFromResponses } from '../utils/api/projectAdapters';

const useProject = () => {
  const { responseData, isLoading, errorMessage, refetch } =
    useAxiosGetRequest('projects/summary_cards');

  const projects = useMemo(
    () => extractProjectsFromResponses(responseData, null),
    [responseData]
  );

  return { projects, loading: isLoading, errorMessage, refetch };
};

export default useProject;