import { useState, useEffect } from 'react';
import useAxiosGetRequest from './services/useAxiosGetRequest';

const useProfile = () => {
  const [profileData, setProfileData] = useState(null);
  const {responseData, isLoading} = useAxiosGetRequest('profile');
  useEffect(() => {
    setProfileData({
      firstname: responseData?.profile_data.firstname,
      lastname: responseData?.profile_data.lastname,
      email: responseData?.profile_data.email
    });
  }, [responseData?.profile_data]);

  return { profileData, isLoading };
};

export default useProfile