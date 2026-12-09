// src/Components/Platform Users/Logout.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { LogOut } from 'lucide-react';
import ConfirmationModal from '../Platform Users/LogoutModal';
import { clearAuthData, clearUserData } from '../../store/slices/userSlice';
import { disconnectSocket, socket } from '../socket';

const LogoutButton = ({ className = '', text = 'Log Out', showIcon = true }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogout = () => {
    try {
      socket?.disconnect?.();
      disconnectSocket();
    } catch {
      // Ignore socket teardown errors on logout
    }
    dispatch(clearAuthData());
    dispatch(clearUserData());
    localStorage.clear();
    sessionStorage.clear();
    setIsModalOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className={`flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer ${className}`}
      >
        {showIcon && <LogOut size={16} />}
        {text}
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
