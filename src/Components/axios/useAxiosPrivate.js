import { useEffect } from 'react';
import useRefreshToken from './useRefreshToken';
import { axiosPrivateInstance } from './axios';
import useGetAuth from '../../utils/useGetAuth';
import { useLocation, useNavigate } from 'react-router-dom';

// Call useAxiosPrivate for authenticated API requests
const useAxiosPrivate = () => {
  const refresh = useRefreshToken();
  const getAuth = useGetAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const requestIntercept = axiosPrivateInstance.interceptors.request.use(
      (config) => {
        if (!config?.headers['Authorization']) {
          const getAuthData = getAuth();
          if (getAuthData?.access_jwt) {
            // While using FormData, omit manual Content-Type so the browser sets the multipart boundary
            if (config.data instanceof FormData) {
              config.headers.set({
                Authorization: `Bearer ${getAuthData.access_jwt}`,
              });
            } else {
              config.headers.set({
                Authorization: `Bearer ${getAuthData.access_jwt}`,
                'Content-Type': 'application/json',
              });
            }
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseIntercept = axiosPrivateInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        const prevRequest = error?.config;
        const status = error?.response?.status ?? error?.status;

        if (status === 403 && prevRequest && !prevRequest.sent) {
          prevRequest.sent = true;
          const newAccessToken = await refresh();
          prevRequest?.headers?.set({ Authorization: `Bearer ${newAccessToken}` });
          return axiosPrivateInstance(prevRequest);
        }

        if (status === 401 || location.pathname === '/login') {
          localStorage.clear();
          sessionStorage.clear();
          navigate('/login', { replace: true });
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axiosPrivateInstance.interceptors.request.eject(requestIntercept);
      axiosPrivateInstance.interceptors.response.eject(responseIntercept);
    };
  }, [refresh, getAuth, location.pathname, navigate]);

  return axiosPrivateInstance;
};

export default useAxiosPrivate;
