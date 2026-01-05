import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

export const useProfileData = () => {
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const userData = useSelector(state => state.user.userData);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
        const API_URL = import.meta.env.VITE_API_URL;
        
        const response = await axios.get(`${API_URL}/api/profile`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });

        const data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          setProfileData(data[0].profile_data);
        } else if (data.well_received) {
          setProfileData(data.profile_data);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        if (userData) {
          setProfileData({
            firstname: userData.firstname,
            lastname: userData.lastname,
            email: userData.email
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfileData();
  }, [userData]);

  return { profileData, isLoading };
};