
import { useCallback } from 'react';
import { writeAuthData } from '../../utils/useAuth';
import { readAuthData } from '../../utils/useGetAuth';
import { axiosInstance } from './axios';

function useRefreshToken() {
  const refresh = useCallback(async () => {
    const currentAuth = readAuthData();
    const { refresh_jwt } = currentAuth;
    if (!refresh_jwt) {
      throw new Error('Missing refresh token');
    }

    const response = await axiosInstance.get('token_refresh', {
      headers: {
        Authorization: `Bearer ${refresh_jwt}`,
      },
    });

    const nextAccessJwt = response?.data?.access_jwt;
    if (!nextAccessJwt) {
      throw new Error('Token refresh did not return an access token');
    }

    writeAuthData({ ...currentAuth, access_jwt: nextAccessJwt });
    return nextAccessJwt;
  }, []);

  return refresh;
}

export default useRefreshToken;