import React from 'react'
import { axiosInstance } from './axios'

function useRefreshToken() {
    const refresh = async () => {
        //change the url to default refresh token url
        const response = await axiosInstance.get('/token_refresh');
        //replace setauthData with function tht stores token;
        setAuthData(prev, ()=>{
            const refreshToken = response.data.refresh_jwt;
             return {...prev, refresh_jwt: refreshToken };
        });
        return response.data.refresh_jwt;
    }
  return refresh;
}

export default useRefreshToken