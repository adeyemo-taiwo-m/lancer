<<<<<<< HEAD
import React, { useState, useEffect, useRef } from 'react'
import { Bell, ChevronDown, X, Menu} from 'lucide-react'
import SideLogo from '../../assets/Images/DashLogo.jpg'
import { sidebarComponent, userComponent } from '../../utils/componentUtility'
=======
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios'; // 1. Import Axios
import { useSelector } from 'react-redux';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'; 
import { 
    Sidebar, Bell, User, Settings, ChevronDown, X, 
    LucideMessageSquareText, Briefcase, LayoutDashboard, Menu, Bot 
} from 'lucide-react';
>>>>>>> 48d90d9 (gitignore edited)

import LogoutButton from '../../Components/Platform Users/Logout'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'

const DashboardCl = () => {

  // State declarations
  const [activeView, setActiveView] = useState('/client-dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const navigate = useNavigate();
  const location = useLocation()
  
  // Profile Menu State
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  // Profile data state
  const [profileData, setProfileData] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(null);
  // Click Outside Listener for Profile Menu

<<<<<<< HEAD
 
  useEffect(() => {
    setActiveView(location.pathname)
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
=======
    // --- EFFECT: Click Outside Profile Menu ---
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isProfileMenuOpen && profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setIsProfileMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isProfileMenuOpen]);

    // --- FETCH DATA (UPDATED TO AXIOS) ---
    const fetchProfileData = async () => {
        try {
            setIsLoadingProfile(true);
            const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
            const API_URL = import.meta.env.VITE_API_URL;
            
            // AXIOS CHANGE: Use axios.get
            const response = await axios.get(`${API_URL}/api/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            // Data is directly in response.data
            const data = response.data;
            
            if (Array.isArray(data) && data.length > 0 && data[0].well_received) {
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
                    username: userData.username,
                    email: userData.email
                });
            }
        } finally {
            setIsLoadingProfile(false);
        }
>>>>>>> 48d90d9 (gitignore edited)
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch profile data from API
  const fetchProfileData = async () => {
    try {
      setIsLoadingProfile(true);

      const token = localStorage.getItem('access_jwt')
      const API_URL = import.meta.env.VITE_API_URL
      const response = await fetch(`${API_URL}/api/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
      if ( data.length > 0 && data[0].well_received) {
        setProfileData(data[0].profile_data);
      } 
    } catch (error) {
      console.error('Error fetching profile data:', error);
      setProfileError(error.message);
    } finally {
      setIsLoadingProfile(false);
    }
  };

    useEffect(() => {
        fetchProfileData();
    }, []);

  const fullName = (profileData?.firstname && profileData?.lastName) ? `${profileData?.firstName} ${profileData?.lastName}` : 'User';
  const getInitials = (userName) => {
    const name = userName.split(',');
    const firstname = name[0];
    const lastname = name[1];
    if(firstname && lastname){
      return `${firstname.charAt(0)}${lastname.charAt(0)}`.toUpperCase()
    }
    if(firstname){
      return firstname.charAt(0).toUpperCase();
    }
  };

  const onmenuClick = (label, actionStatus) => {
    handleMenuClick(label);
    setIsProfileMenuOpen(actionStatus)
  }

  const initials = getInitials(fullName);

  const setCurrentTab = (appPath)=>{
    setActiveView(appPath);
    const defaultPath = '/client-dashboard';
    switch (appPath) {
      case `${defaultPath}`:
        navigate(`${defaultPath}`);
        break;
      case `${defaultPath}/projects`:
        navigate(`${defaultPath}projects`);
        break;
      case `${defaultPath}/messages`:
        navigate(`${defaultPath}/messages`)
        break;
      case `${defaultPath}/settings`:
        navigate(`${defaultPath}/settings`)
        break;
      default:
        defaultPath;
        break;
    }
  }

  // Check screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      if (mobile) {
        setIsSidebarOpen(false)
      } else {
        setIsSidebarOpen(true)
      }
    }
    
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  // Lock/unlock body scroll
  useEffect(() => {
    if (isMobile && isSidebarOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobile, isSidebarOpen])

  // UI control functions
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const handleMenuClick = (view) => {
    setActiveView(view)
    if (isMobile) {
      setIsSidebarOpen(false)
    }
  }

  const handleOverlayClick = () => {
    if (isMobile) {
      setIsSidebarOpen(false)
    }
  }

  return (
    <div className="flex w-full h-screen overflow-hidden bg-white third-font">
      {/* Overlay for mobile sidebar */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-20 z-30"
          onClick={handleOverlayClick}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isMobile ? 'fixed left-0 z-40' : 'relative'} 
        ${isSidebarOpen ? 'w-64' : 'w-0'} 
        border-r border-gray-200 flex flex-col transition-all duration-300 overflow-hidden bg-white
        ${isMobile ? 'shadow-2xl h-full' : 'h-full'}
      `}>
        
<<<<<<< HEAD
        {/* Logo Section */}
        <div className="px-4 py-3 border-b border-gray-200 flex-shrink-0">
          {isMobile && (
            <button 
              onClick={toggleSidebar} 
              className="p-2 hover:bg-gray-50 text-gray-600 rounded-lg transition-colors mb-2"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
          <img src={SideLogo} className='h-14 w-full object-contain' alt="Lancer-logo" />
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {sidebarComponent.map((item)=>{
            const Icon = item.componentIcon;
            return <div key={item.id}  className={`flex items-center px-3 py-3 rounded-lg font-medium transition-all duration-200 text-sm ${
              activeView === item.path
                ? 'bg-blue-50 text-blue-700' 
                : 'text-gray-700 hover:bg-gray-50'
            }`} onClick={()=> setCurrentTab(item.path)}  >
              <Icon size={18} className="mr-3" />
              <span >{item.componentName}</span>
            </div>
          })}
        </nav>
        
        {/* Bottom section */}
        <div className="p-3 border-t border-gray-200 flex-shrink-0">
            {/* Log Out link */}
            <LogoutButton 
              className="w-full justify-start px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-all duration-200"
              text="Log Out"
              showIcon={true}
            />
        </div>
      </aside>
=======
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    // --- HELPERS ---
    const firstName = profileData?.firstname || userData?.firstname || '';
    const lastName = profileData?.lastname || userData?.lastname || '';
    const email = profileData?.email || userData?.email || '';
    const fullName = (firstName && lastName) ? `${firstName} ${lastName}` : 'User';

    const getInitials = (first, last) => {
        if (first && last) return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
        if (first) return first.charAt(0).toUpperCase();
        return 'U';
    };
    const initials = getInitials(firstName, lastName);

    // Dynamic Link Styling Helper
    const navLinkClasses = ({ isActive }) => `
        flex items-center px-3 py-3 rounded-lg font-medium transition-all duration-200 text-sm 
        ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}
    `;

    return (
        <div className="flex w-full h-screen overflow-hidden bg-white third-font">
            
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
                
                {/* Logo Section */}
                <div className="px-4 py-3 border-b border-gray-200 flex-shrink-0 flex items-center gap-2">
                    {isMobile && (
                        <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-gray-50 text-gray-600 rounded-lg">
                            <X size={20} />
                        </button>
                    )}
                    {/* Navigate to Root Dashboard */}
                    <button onClick={() => navigate('/')} className="w-full text-left focus:outline-none hover:opacity-80 transition-opacity">
                        <img src={SideLogo} className='h-14 w-full object-contain' alt="Lancer-logo" />
                    </button>
                </div>
                
                {/* Navigation Links */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    
                    {/* 1. Dashboard (The 'index' route) */}
                    <NavLink to="" end className={navLinkClasses}>
                        <LayoutDashboard size={18} className="mr-3" />
                        <span>Dashboard</span>
                    </NavLink>

                    {/* 2. Projects */}
                    <NavLink to="projects" className={navLinkClasses}>
                        <Briefcase size={18} className="mr-3" />
                        <span>Projects</span>
                    </NavLink>

                    {/* 3. Messages */}
                    <NavLink to="messages" className={navLinkClasses}>
                        <LucideMessageSquareText size={18} className="mr-3" />
                        <span>Messages</span>
                    </NavLink>

                    {/* 4. Assistant (Previously 'personal-chat') */}
                    <NavLink to="assistant" className={navLinkClasses}>
                        <Bot size={18} className="mr-3" />
                        <span>Assistant</span>
                    </NavLink>

                    {/* 5. Settings */}
                    <NavLink to="settings" className={navLinkClasses}>
                        <Settings size={18} className="mr-3" />
                        <span>Settings</span>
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
>>>>>>> 48d90d9 (gitignore edited)

            {/* --- MAIN CONTENT AREA --- */}
            <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Top Navbar */}
                <nav className="w-full py-3 px-4 flex justify-between items-center border-b border-gray-200 relative z-50 flex-shrink-0 bg-white">
                    <div className="flex items-center gap-3 flex-1">
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                            className="p-2 hover:bg-gray-50 text-gray-600 rounded-lg transition-colors"
                        >
                            <Menu size={20} />
                        </button>
                        
                        <div className="relative max-w-md w-full">
                            <input 
                                type="text" 
                                placeholder="Search" 
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>

          {/* Right side - Notifications and Profile */}
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button 
              className={`p-2 rounded-lg transition-colors relative ${
                activeView === 'notifications' 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'hover:bg-gray-50 text-gray-600' 
              }`}
            >
              <Bell size={20} className={activeView === 'notifications' ? 'text-blue-700' : 'text-gray-600'} />
              
              {activeView !== 'notifications' && (
                <span className="absolute top-1 right-1 flex items-center justify-center w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            
            {/* Profile section with Dropdown */}
            <div className="relative pl-3 border-l border-gray-200" ref={profileMenuRef}>
              <button 
                onClick={() => {
                  setIsProfileMenuOpen(!isProfileMenuOpen);
                }}
                className={`flex items-center gap-2 rounded-lg p-1 transition-all duration-200 ${
                  isProfileMenuOpen ? 'bg-gray-50 ring-2 ring-blue-100' : 'hover:bg-gray-50'
                }`}
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                  {isLoadingProfile ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span className="text-white font-semibold text-sm">
                      {initials}
                    </span>
                  )}
                </div>
                
                {/* Name and Email */}
                <div className="text-left min-w-0 hidden md:block">
                  <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
                    {isLoadingProfile ? 'Loading...' : fullName}
                  </p>
                  <p className="text-xs text-gray-500 truncate max-w-[150px]">
                    {profileData?.email}
                  </p>
                </div>

                                <ChevronDown size={16} className={`text-gray-400 flex-shrink-0 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180 text-blue-600' : ''}`} />
                            </button>

              {/* THE DROPDOWN MENU */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                  
                  {/* Menu Header (Mobile only) */}
                  <div className="px-4 py-2 border-b border-gray-100 md:hidden">
                    <p className="text-sm font-medium text-gray-900">{fullName}</p>
                    <p className="text-xs text-gray-500 truncate">{profileData?.email}</p>
                  </div>

                  {/* View Profile Option */}
                  {userComponent.map((item)=>{
                    const Icons = item.componentIcon;
                    return <button onClick={()=> onmenuClick(item.label, false) } className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 transition-colors">
                      <Icons size={16} /> {item.componentName}
                    </button>
                  })}
                  <div className="h-px bg-gray-100 my-1"></div>

                  {/* Logout Option */}
                  <div onClick={() => setIsProfileMenuOpen(false)}>
                    <LogoutButton 
                      className="w-full justify-start px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                      text="Log Out"
                      showIcon={true}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
        
        {/* Content area */}
        <div className="flex-1 overflow-hidden">
          <Outlet/>
        </div>
      </div>
    </div>
  )
}

export default DashboardCl;