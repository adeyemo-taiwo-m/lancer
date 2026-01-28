// src/components/LogoutButton.jsx
import { useState } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import ConfirmationModal from '../Platform Users/LogoutModal'; 

const LogoutButton = ({ className = "" }) => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogout = async () => {
    localStorage.clear();
    navigate('/login', { replace: true });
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