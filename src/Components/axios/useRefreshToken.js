
import useAuth from '../../utils/useAuth';
import useGetAuth from '../../utils/useGetAuth';
import { axiosInstance } from './axios'
const setAuth = useAuth();
const getAuth = useGetAuth();

function useRefreshToken() {
    const refresh = async () => {
        const {refresh_jwt} = getAuth();
        const response = await axiosInstance.get('token_refresh', 
            {headers: {
                Authorization: `Bearer ${refresh_jwt}`
            }}
        );
        const data = {...getAuth(), access_jwt: response.data.access_jwt};
        setAuth(data);
        return response.data.access_jwt;
    }
  return refresh;
}

export default useRefreshToken