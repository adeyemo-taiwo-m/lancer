import { useEffect, useRef } from 'react';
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

  const pathnameRef = useRef(location.pathname);
  pathnameRef.current = location.pathname;

  useEffect(() => {
    const requestIntercept = axiosPrivateInstance.interceptors.request.use(
      (config) => {
        const existingAuth =
          typeof config?.headers?.get === 'function'
            ? config.headers.get('Authorization')
            : config?.headers?.Authorization;

        if (!existingAuth) {
          const authData = getAuth();
          if (authData?.access_jwt) {
            if (typeof config?.headers?.set === 'function') {
              config.headers.set('Authorization', `Bearer ${authData.access_jwt}`);
              // While using FormData, omit manual Content-Type so the browser sets the multipart boundary
              if (!(config.data instanceof FormData)) {
                config.headers.set('Content-Type', 'application/json');
              }
            } else {
              config.headers = {
                ...config.headers,
                Authorization: `Bearer ${authData.access_jwt}`,
                ...(config.data instanceof FormData
                  ? {}
                  : { 'Content-Type': 'application/json' }),
              };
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
          try {
            const newAccessToken = await refresh();
            if (typeof prevRequest?.headers?.set === 'function') {
              prevRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);
            } else {
              prevRequest.headers = {
                ...prevRequest.headers,
                Authorization: `Bearer ${newAccessToken}`,
              };
            }
            return axiosPrivateInstance(prevRequest);
          } catch {
            localStorage.clear();
            sessionStorage.clear();
            navigate('/login', { replace: true });
            return Promise.reject(error);
          }
        }

        if (status === 401 || pathnameRef.current === '/login') {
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
  }, [refresh, getAuth, navigate]);

  return axiosPrivateInstance;
};

export default useAxiosPrivate;
