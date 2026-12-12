
import { useCallback, useEffect, useRef, useState } from 'react';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';

// Global GET request hook
const useAxiosGetRequest = (link) => {
  const request = useAxiosPrivate();
  const [errorMessage, setErrorMessage] = useState({});
  const [responseData, setResponseData] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const requestSeqRef = useRef(0);
  const previousLinkRef = useRef(link);

  const getRequest = useCallback(async () => {
    if (!link) return;
    const seq = ++requestSeqRef.current;
    try {
      setIsLoading(true);
      setErrorMessage({});
      const response = await request.get(link);
      if (seq !== requestSeqRef.current) return;
      if (response.status === 200 || response.status === 201) {
        setResponseData(response?.data);
      }
    } catch (error) {
      if (seq !== requestSeqRef.current) return;
      setErrorMessage(error || {});
    } finally {
      if (seq === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [link, request]);

  useEffect(() => {
    if (previousLinkRef.current !== link) {
      previousLinkRef.current = link;
      setResponseData(undefined);
      setErrorMessage({});
    }
    if (!link) {
      requestSeqRef.current += 1;
      setIsLoading(false);
      return;
    }
    getRequest();
  }, [link, getRequest]);

  return { responseData, errorMessage, isLoading, refetch: getRequest };
};

export default useAxiosGetRequest;