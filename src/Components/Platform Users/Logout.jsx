// src/components/LogoutButton.jsx
import React, { useState } from 'react'; 
import axios from 'axios'; // 1. Import Axios
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import useAuthService from '../auth';
import ConfirmationModal from '../Platform Users/LogoutModal'; 

const LogoutButton = ({ className = "" }) => {
  const navigate = useNavigate();
  const { clearTokens } = useAuthService();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogout = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      
      // Get the token to authorize the logout request
      const token = localStorage.getItem('access_token');

      // 2. Axios implementation (Uncommented and updated)
      // We pass an empty object {} as the body, and headers in the config object
      if (token) {
        await axios.post(
          `${API_URL}/api/logout`, 
          {}, 
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }

      // Clear all local storage data
      clearTokens();
      
      // Redirect to signin page
      navigate('/login', { replace: true });

    } catch (error) {
      console.error('Logout error:', error);
      
      // Axios specific error logging (optional)
      if (error.response) {
        console.error('Server responded with:', error.response.status);
      }

      // Fallback: Even if API call fails, still clear local data and redirect
      // This prevents a user from being "stuck" logged in if the server is down
      clearTokens();
      navigate('/login', { replace: true });
    } finally {
      setIsModalOpen(false); 
    }
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)} 
        className={`flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors ${className}`}
      >
        <LogOut size={16} />
        Log Out
      </button>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)} 
        onConfirm={handleLogout} 
        title="Confirm Log Out"
        message="Are you sure you want to log out of your account?"
        confirmText="Yes, Log Out"
        cancelText="Cancel"
      />
    </>
  );
};

export default LogoutButton;