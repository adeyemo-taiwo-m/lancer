import { useState, useEffect } from 'react';
import useAxiosGetRequest from './services/useAxiosGetRequest';
import { readAuthData } from '../utils/useGetAuth';

const useProfile = () => {
  const [profileData, setProfileData] = useState(() => {
    const auth = readAuthData();
    if (auth?.firstname || auth?.lastname || auth?.email) {
      return {
        firstname: auth.firstname || '',
        lastname: auth.lastname || '',
        email: auth.email || '',
        username: auth.username || '',
        user_id: auth.user_id ?? null,
        user_category: auth.user_category ?? null,
      };
    }
    return null;
  });

  const { responseData, isLoading, errorMessage, refetch } =
    useAxiosGetRequest('profile_setup');

  useEffect(() => {
    const raw = responseData?.profile_data;
    if (raw && typeof raw === 'object') {
      const auth = readAuthData();
      setProfileData({
        ...raw,
        firstname: raw.firstname ?? auth?.firstname ?? '',
        lastname: raw.lastname ?? auth?.lastname ?? '',
        email: raw.email ?? raw.contact_email ?? auth?.email ?? '',
        username: raw.username ?? auth?.username ?? '',
        user_id: raw.user_id ?? raw.id ?? auth?.user_id ?? null,
        user_category: responseData?.user_category ?? auth?.user_category ?? null,
      });
    }
  }, [responseData]);

  return {
    profileData,
    isLoading,
    errorMessage,
    profileComplete: responseData?.profile_complete,
    userCategory: responseData?.user_category ?? profileData?.user_category ?? null,
    refetch,
  };
};

export default useProfile;