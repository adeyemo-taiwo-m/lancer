import { useEffect } from 'react'
import useRefreshToken from './useRefreshToken'
import { axiosPrivateInstance } from './axios';
import useGetAuth from '../../utils/useGetAuth';
import { useLocation, useNavigate } from 'react-router-dom';



//call this use axio private for request that has been authenticated
const useAxiosPrivate = () => {
    const refresh = useRefreshToken();
    const getAuth = useGetAuth();
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(()=>{
        const requestIntercept = axiosPrivateInstance.interceptors.request.use(
            (config)=> {
                if (!config?.headers['Authorization']){
                    const getAuthData = getAuth();
                    //this process a post request with the formdata ie while using formdata no need to set Content-Type
                    if(getAuthData.access_jwt && config.data instanceof FormData) {
                        config.headers.set({
                           'Authorization': `Bearer ${getAuthData.access_jwt}`
                        })
                    }else{
                        config?.headers.set(
                            {
                                'Authorization': `Bearer ${getAuthData.access_jwt}`,
                                'Content-Type': 'application/json'
                            }
                        )
                    }
                }
                
                return config;
            }, (error)=> Promise.reject(error)
        )

        const responseIntercept = axiosPrivateInstance.interceptors.response.use(
            response => response, async (error) => {
                const prevRequest = error?.config;
                if(error?.status === 403 && !prevRequest.sent){
                    prevRequest.sent = true;
                    const newAccessToken = await refresh();
                    prevRequest?.headers.set({'Authorization': `Bearer ${newAccessToken}`});
                    return axiosPrivateInstance(prevRequest);
                }
                if(error.status === 401 || location.pathname === 'login' || typeof error.status === 'undefined'){
                    
                    localStorage.clear();
                    sessionStorage.clear();
                    navigate('/login');
                }
                return Promise.reject(error); 
            }
        )

        return ()=>{
            axiosPrivateInstance.interceptors.request.eject(requestIntercept);
            axiosPrivateInstance.interceptors.response.eject(responseIntercept);
        }
    }, [refresh, getAuth.access_jwt])
  return axiosPrivateInstance;
}

export default useAxiosPrivate