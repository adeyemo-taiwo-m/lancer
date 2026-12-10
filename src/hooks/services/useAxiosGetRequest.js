
import { useCallback, useEffect, useState } from 'react';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';

// Global GET request hook
const useAxiosGetRequest = (link) => {
  const request = useAxiosPrivate();
  const [errorMessage, setErrorMessage] = useState({});
  const [responseData, setResponseData] = useState();
  const [isLoading, setIsLoading] = useState(false);

  const getRequest = useCallback(async () => {
    if (!link) return;
    try {
      setIsLoading(true);
      setErrorMessage({});
      const response = await request.get(link);
      if (response.status === 200 || response.status === 201) {
        setResponseData(response?.data);
      }
    } catch (error) {
      setErrorMessage(error || {});
    } finally {
      setIsLoading(false);
    }
  }, [link, request]);

  useEffect(() => {
    if (!link) return;
    getRequest();
  }, [link, getRequest]);

  return { responseData, errorMessage, isLoading, refetch: getRequest };
};

export default useAxiosGetRequest;