import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Menu, Bell, ChevronDown, User, LogOut, Settings } from 'lucide-react';
import SideLogo from '../../assets/Images/DashLogo.jpg';
import { clearAuthData, clearUserData } from '../../store/slices/userSlice';
import { disconnectSocket, socket } from '../../Components/socket';

const DashboardNavbar = ({ 
  isSidebarOpen, 
  setIsSidebarOpen, 
  profileData, 
  isLoading 
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // --- Dropdown State & Refs ---
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // --- Display Logic ---
  const firstName = profileData?.firstname || '';
  const lastName = profileData?.lastname || '';
  const email = profileData?.email || '';
  
  const fullName = (firstName && lastName) 
    ? `${firstName} ${lastName}` 
    : (firstName || 'Freelancer');

  const initials = (firstName && lastName) 
    ? `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() 
    : 'U';

  // --- Click Outside to Close Logic ---
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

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
    setIsProfileOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <nav className="w-full py-3 px-6 flex justify-between items-center border-b border-gray-200 bg-white sticky top-0 z-50">
      
      {/* --- LEFT SECTION: Logo + Toggle + Search --- */}
      <div className="flex items-center gap-6 flex-1">
        
        {/* 1. LOGO */}
        <div className="flex-shrink-0 cursor-pointer" onClick={() => navigate('/')}>
          <img 
            src={SideLogo} 
            className="h-10 w-auto object-contain" 
            alt="Lancer Logo" 
          />
        </div>

        {/* 2. Menu Toggle */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
        >
          <Menu size={22} />
        </button>
        
        {/* 3. Search Bar */}
        <div className="relative max-w-md w-full hidden sm:block">
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* --- RIGHT SECTION: Notifications & Profile --- */}
      <div className="flex items-center gap-4">
        <NavLink 
          to="notifications"
          className={({ isActive }) => `p-2.5 rounded-lg transition-colors relative ${isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100 text-gray-600'}`}
        >
          <Bell size={22} />
          <span className="absolute top-2 right-2 flex items-center justify-center w-2 h-2 bg-red-500 rounded-full border border-white"></span>
        </NavLink>
        
        {/* PROFILE SECTION WRAPPER (Ref for click-outside) */}
        <div 
          className="relative pl-4 border-l border-gray-200"
          ref={dropdownRef}
        >
          {/* PROFILE BUTTON (Toggle) */}
          <button 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`flex items-center gap-3 hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors ${isProfileOpen ? 'bg-gray-100' : ''}`}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm border border-gray-100">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span className="text-white font-semibold text-sm">{initials}</span>
              )}
            </div>
            
            <div className="text-left min-w-0 hidden md:block">
              <p className="text-sm font-semibold text-gray-900 truncate max-w-[150px]">
                {isLoading ? 'Loading...' : fullName}
              </p>
              <p className="text-xs text-gray-500 truncate max-w-[150px]">{email}</p>
            </div>
            
            {/* Chevron rotates when open */}
            <ChevronDown 
              size={16} 
              className={`text-gray-400 flex-shrink-0 hidden md:block transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} 
            />
          </button>

          {/* --- DROPDOWN MENU --- */}
          {isProfileOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              
              {/* Mobile Info (Visible only on small screens) */}
              <div className="px-4 py-3 border-b border-gray-100 md:hidden">
                <p className="text-sm font-semibold text-gray-900">{fullName}</p>
                <p className="text-xs text-gray-500 truncate">{email}</p>
              </div>

              {/* Menu Items */}
              <div className="py-1">
                <button 
                  onClick={() => {
                    navigate('profile');
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User size={16} className="text-gray-400" />
                  Profile
                </button>
                
                <button 
                  onClick={() => {
                    navigate('settings'); // Update route as needed
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Settings size={16} className="text-gray-400" />
                  Settings
                </button>
              </div>

              <div className="border-t border-gray-100 mt-1 pt-1">
                <button 
                  onClick={()=> handleLogout() }
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
          {/* --- END DROPDOWN --- */}
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;