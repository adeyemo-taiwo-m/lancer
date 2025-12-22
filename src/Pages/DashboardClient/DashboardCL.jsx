import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'; // ✅ Router Hooks
import { 
    Sidebar, Bell, User, Settings, ChevronDown, X, 
    LucideMessageSquareText, Briefcase, LayoutDashboard, Menu, Bot 
} from 'lucide-react';

import SideLogo from '../../assets/Images/DashLogo.jpg';
import LogoutButton from '../../Components/Platform Users/Logout';

const DashboardCl = () => {
    // --- ROUTING HOOKS ---
    const location = useLocation();
    const navigate = useNavigate();

    // --- UI STATE ---
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    
    // --- PROFILE STATE ---
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const profileMenuRef = useRef(null);
    const [profileData, setProfileData] = useState(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
        
    const userData = useSelector(state => state.user.userData);

    // --- EFFECT: Close Sidebar on Route Change (Mobile) ---
    useEffect(() => {
        if (isMobile) {
            setIsSidebarOpen(false);
        }
    }, [location.pathname, isMobile]);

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

    // --- FETCH DATA ---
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

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            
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
    };

    useEffect(() => {
        fetchProfileData();
    }, []);

    // --- SCREEN SIZE HANDLER ---
    useEffect(() => {
        const checkScreenSize = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            // Default: Open on desktop, closed on mobile
            setIsSidebarOpen(!mobile); 
        };
        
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
                    <button onClick={() => navigate('/client-dashboard')} className="w-full text-left focus:outline-none hover:opacity-80 transition-opacity">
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

                    <div className="flex items-center gap-3">
                        {/* Notifications Link */}
                        <NavLink 
                            to="notifications"
                            className={({ isActive }) => `p-2 rounded-lg transition-colors relative ${isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-600'}`}
                        >
                            <Bell size={20} />
                            {/* Logic for red dot can go here */}
                            <span className="absolute top-1 right-1 flex items-center justify-center w-2 h-2 bg-red-500 rounded-full"></span>
                        </NavLink>
                        
                        {/* Profile Dropdown */}
                        <div className="relative pl-3 border-l border-gray-200" ref={profileMenuRef}>
                            <button 
                                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                                className={`flex items-center gap-2 rounded-lg p-1 transition-all duration-200 ${isProfileMenuOpen ? 'bg-gray-50 ring-2 ring-blue-100' : 'hover:bg-gray-50'}`}
                            >
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                                    {isLoadingProfile ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <span className="text-white font-semibold text-sm">{initials}</span>
                                    )}
                                </div>
                                
                                <div className="text-left min-w-0 hidden md:block">
                                    <p className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
                                        {isLoadingProfile ? 'Loading...' : fullName}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate max-w-[150px]">{email}</p>
                                </div>

                                <ChevronDown size={16} className={`text-gray-400 flex-shrink-0 transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180 text-blue-600' : ''}`} />
                            </button>

                            {isProfileMenuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                                    <div className="px-4 py-2 border-b border-gray-100 md:hidden">
                                        <p className="text-sm font-medium text-gray-900">{fullName}</p>
                                        <p className="text-xs text-gray-500 truncate">{email}</p>
                                    </div>

                                    <button
                                        onClick={() => { navigate('profile'); setIsProfileMenuOpen(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 transition-colors"
                                    >
                                        <User size={16} /> View Profile
                                    </button>

                                    <button
                                        onClick={() => { navigate('settings'); setIsProfileMenuOpen(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 transition-colors"
                                    >
                                        <Settings size={16} /> Settings
                                    </button>

                                    <div className="h-px bg-gray-100 my-1"></div>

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
                
                {/* --- DYNAMIC CONTENT RENDERED HERE --- */}
                <div className="flex-1 overflow-hidden">
                    <Outlet /> 
                </div>
            </div>
        </div>
    );
};

export default DashboardCl;