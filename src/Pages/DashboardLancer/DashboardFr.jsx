import React, { useState, useEffect } from 'react';
import { useLocation, NavLink, Outlet } from 'react-router-dom'; 
import { 
  LayoutDashboard, Briefcase, LucideMessageSquareText, 
  Settings, HelpCircle
} from 'lucide-react';
import LogoutButton from '../../Components/Platform Users/Logout';
import useProfile from '../../hooks/useProfile';

// Imports
import DashboardNavbar from './DashboardNavbar'; 
const DashboardFr = () => {
  const location = useLocation();
  
  // --- STATE ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Default open based on image
  const [isMobile, setIsMobile] = useState(false);
  
  // --- CUSTOM HOOK ---
  const { profileData, isLoading } = useProfile()

  // RESPONSIVE EFFECT
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile && !isSidebarOpen) setIsSidebarOpen(true);
      if (mobile) setIsSidebarOpen(false);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Close sidebar on mobile route change
  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
  }, [location.pathname, isMobile]);

  // --- HELPER ---
  const getNavLinkClass = ({ isActive }) => 
    `flex items-center px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-[#374151] hover:bg-gray-100'
    }`;

  return (
    <div className="flex flex-col w-full h-screen overflow-hidden bg-gray-50 third-font">
      
      {/* 1. NAVBAR (Now contains the Logo) */}
      <DashboardNavbar 
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        profileData={profileData}
        isLoading={isLoading}
      />

      {/* 2. MAIN CONTAINER */}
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
          
          {/* LOGO SECTION REMOVED 
              The sidebar now starts immediately with the navigation items 
          */}

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <NavLink to="/freelancer-dashboard" end className={getNavLinkClass}>
              <LayoutDashboard size={20} className="mr-3" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/freelancer-dashboard/jobs" className={getNavLinkClass}>
              <Briefcase size={20} className="mr-3" />
              <span>Jobs</span>
            </NavLink>
            <NavLink to="messages" className={getNavLinkClass}>
              <LucideMessageSquareText size={20} className="mr-3" />
              <span>Messages</span>
            </NavLink>
             <NavLink to="settings" className={getNavLinkClass}>
              <Settings size={20} className="mr-3" />
              <span>Settings</span>
            </NavLink>
            <NavLink to="help" className={getNavLinkClass}>
              <HelpCircle size={20} className="mr-3" />
              <span>Help Center</span>
            </NavLink>
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-gray-200 flex-shrink-0">
             <LogoutButton 
                className="w-full justify-start px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
                text="Log Out"
                showIcon={true}
             />
          </div>
        </aside>

        {/* --- CONTENT AREA --- */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto bg-gray-50">
             <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardFr;