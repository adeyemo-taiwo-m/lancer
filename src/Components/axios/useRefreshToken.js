
import useAuth from '../../utils/useAuth';
import { axiosInstance } from './axios'
const setAuth = useAuth();

function useRefreshToken() {
    const refresh = async () => {
        const response = await axiosInstance.get('token_refresh');
        console.log(response)
        setAuth(prev, ()=>{
            const refreshToken = response.access_jwt;
             return {...prev, access_jwt: refreshToken };
        });
        return response.access_jwt;
    }
  return refresh;
}

export default useRefreshToken