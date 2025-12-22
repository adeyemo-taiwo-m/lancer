import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, NavLink, Outlet } from 'react-router-dom'; // ✅ Router Hooks
import { 
  Bell, LayoutDashboard, Briefcase, LucideMessageSquareText, 
  Menu, X, ChevronDown, Settings, HelpCircle 
} from 'lucide-react';
import { useSelector } from 'react-redux';
import SideLogo from '../../assets/Images/SVG/Flogo2.svg';
import LogoutButton from '../../Components/Platform Users/Logout';

const DashboardFr = () => {
  // --- ROUTING HOOKS ---
  const location = useLocation();
  const navigate = useNavigate();

  // --- UI STATE ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // --- DATA STATE ---
  const [profileData, setProfileData] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  
  const userData = useSelector(state => state.user.userData);

  // --- HELPER: Active Link Styling ---
  // This automatically styles the link when the URL matches
  const getNavLinkClass = ({ isActive }) => {
    return `flex items-center px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-blue-50 text-blue-700' 
        : 'text-[#374151] hover:bg-gray-50'
    }`;
  };

  // --- EFFECT: Close Sidebar on Mobile Route Change ---
  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
  }, [location.pathname, isMobile]);

  // --- EFFECT: Screen Size ---
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Default to open on desktop, closed on mobile
      setIsSidebarOpen(!mobile);
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // --- DATA FETCHING (Profile) ---
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoadingProfile(true);
        const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
        const API_URL = import.meta.env.VITE_API_URL;
        
        const response = await fetch(`${API_URL}/api/profile`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch profile');
        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
          setProfileData(data[0].profile_data);
        } else if (data.well_received) {
          setProfileData(data.profile_data);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        // Fallback to Redux data if API fails
        if (userData) {
          setProfileData({
            firstname: userData.firstname,
            lastname: userData.lastname,
            email: userData.email
          });
        }
      } finally {
        setIsLoadingProfile(false);
      }
    };
    fetchProfileData();
  }, [userData]);

  // --- DERIVED DATA ---
  const firstName = profileData?.firstname || userData?.firstname || '';
  const lastName = profileData?.lastname || userData?.lastname || '';
  const email = profileData?.email || userData?.email || '';
  
  // Logic to determine display name
  const fullName = (firstName && lastName) 
    ? `${firstName} ${lastName}` 
    : (firstName || 'Freelancer');

  const initials = (firstName && lastName) 
    ? `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() 
    : 'U';

  return (
    <div className="flex flex-col w-full h-screen overflow-hidden bg-gray-50 third-font">
      
      {/* --- TOP NAVIGATION BAR --- */}
      <nav className="w-full py-4 px-6 flex justify-between items-center border-b border-gray-200 relative z-50 flex-shrink-0 bg-white">
        
        {/* Left: Mobile Toggle & Search */}
        <div className="flex items-center gap-4 flex-1">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="p-2 hover:bg-gray-100 text-gray-700 rounded-lg transition-colors"
          >
            <Menu size={22} />
          </button>
          
          <div className="relative max-w-md w-full hidden sm:block">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Right: Notifications & Profile */}
        <div className="flex items-center gap-4">
          <NavLink 
            to="notifications"
            className={({ isActive }) => `p-2.5 rounded-lg transition-colors relative ${isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100 text-gray-700'}`}
          >
            <Bell size={22} />
            <span className="absolute top-2 right-2 flex items-center justify-center w-2 h-2 bg-red-500 rounded-full"></span>
          </NavLink>
          
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <button 
              onClick={() => navigate('profile')}
              className="flex items-center gap-3 hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                {isLoadingProfile ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span className="text-white font-semibold text-sm">{initials}</span>
                )}
              </div>
              
              <div className="text-left min-w-0 hidden md:block">
                <p className="text-sm font-semibold text-gray-900 truncate max-w-[150px]">
                  {isLoadingProfile ? 'Loading...' : fullName}
                </p>
                <p className="text-xs text-gray-500 truncate max-w-[150px]">{email}</p>
              </div>
              <ChevronDown size={16} className="text-gray-400 flex-shrink-0 hidden md:block" />
            </button>
          </div>
        </div>
      </nav>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex flex-1 w-full overflow-hidden relative">
        
        {/* Mobile Overlay */}
        {isMobile && isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-20 z-30"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* --- SIDEBAR --- */}
        <aside className={`
          ${isMobile ? 'fixed left-0 z-40' : 'relative'}
          ${isSidebarOpen ? 'w-64' : 'w-0'}
          border-r border-gray-200 flex flex-col transition-all duration-300 overflow-hidden bg-white
          ${isMobile ? 'shadow-2xl h-full' : 'h-full'}
        `}>

          {/* Logo */}
          <div className="h-24 px-6 py-4 border-b border-gray-100 flex-shrink-0 relative flex items-center justify-center">
            {isMobile && (
              <button onClick={() => setIsSidebarOpen(false)} className="absolute top-3 right-3 p-2 text-gray-600">
                <X size={20} />
              </button>
            )}
            <img src={SideLogo} className='max-h-16 w-auto max-w-full object-contain' alt="Logo" />
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            
            {/* 1. Dashboard (Index) */}
            <NavLink to="" end className={getNavLinkClass}>
              <LayoutDashboard size={20} className="mr-3" />
              <span>Dashboard</span>
            </NavLink>

            {/* 2. Jobs */}
            <NavLink to="jobs" className={getNavLinkClass}>
              <Briefcase size={20} className="mr-3" />
              <span>Jobs</span>
            </NavLink>

            {/* 3. Messages */}
            <NavLink to="messages" className={getNavLinkClass}>
              <LucideMessageSquareText size={20} className="mr-3" />
              <span>Messages</span>
            </NavLink>

             {/* 4. Settings */}
             <NavLink to="settings" className={getNavLinkClass}>
              <Settings size={20} className="mr-3" />
              <span>Settings</span>
            </NavLink>

            {/* 5. Help */}
            <NavLink to="help" className={getNavLinkClass}>
              <HelpCircle size={20} className="mr-3" />
              <span>Help Center</span>
            </NavLink>

          </nav>

          {/* Bottom Section */}
          <div className="p-3 border-t border-gray-200 flex-shrink-0">
             <LogoutButton 
                className="w-full justify-start px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
                text="Log Out"
                showIcon={true}
             />
          </div>
        </aside>

        {/* --- DYNAMIC CONTENT (Replaces the old Switch Statement) --- */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto bg-gray-50">
             {/* This Outlet renders whatever Child Route is matched in App.jsx */}
             <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardFr;