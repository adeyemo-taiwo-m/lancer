
import useAuth from '../../utils/useAuth';
import { axiosInstance } from './axios'
const setAuth = useAuth();

function useRefreshToken() {
    const refresh = async () => {
        const response = await axiosInstance.get('/token_refresh');
        setAuth(prev, ()=>{
            const refreshToken = response.data.refresh_jwt;
             return {...prev, access_jwt: refreshToken };
        });
        return response.data.refresh_jwt;
    }
  return refresh;
}

export default useRefreshToken