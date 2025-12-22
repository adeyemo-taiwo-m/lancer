import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react'; 
import { useLocation, useNavigate } from 'react-router-dom'; 

// --- IMPORTS ---
import DynamicDashboard from './ProjectReport'; 
import ProjectDashboard from '../../Sections/Client Side/Projects/ProjectDashboard';
import FullProjectDashboard from '../../Sections/Client Side/Projects/Projects';
import Notifications from '../../Pages/Notifications/Notifications'; 

const DashboardMain = () => {
  const [viewMode, setViewMode] = useState('overview');
  const [selectedProject, setSelectedProject] = useState(null);
  
  // NEW: Keeps track of where we came from ('overview' or 'list')
  const [originView, setOriginView] = useState('overview');

  const location = useLocation();
  const navigate = useNavigate();

  // --- 1. SYNC STATE WITH URL ---
  useEffect(() => {
    const path = location.pathname;
    
    // Logic to set the initial view based on URL
    if (path.endsWith('/projects')) {
      setViewMode('list');
      setSelectedProject(null);
    } else if (path.endsWith('/notifications')) {
      setViewMode('notifications');
      setSelectedProject(null);
    } else {
      setViewMode('overview');
      setSelectedProject(null);
    }
  }, [location.pathname]);

  // --- NAVIGATION ACTIONS ---

  const handleViewAllProjects = () => {
    navigate('projects', { state: { fromOverview: true } }); 
  };

  const handleViewAllActivity = () => {
    navigate('notifications', { state: { fromOverview: true } });
  };

  // --- 2. MODIFIED: CAPTURE THE SOURCE ---
  const handleSelectProject = (project) => {
    // Before we switch to detail, remember where we are right now!
    // If viewMode is 'overview', we will return to overview.
    // If viewMode is 'list', we will return to list.
    setOriginView(viewMode); 

    setSelectedProject(project);
    setViewMode('detail');
  };

  // --- 3. MODIFIED: BACK BUTTON LOGIC ---
  const handleBack = () => {
    if (viewMode === 'detail') {
      // LOGIC: Check where we came from
      if (originView === 'overview') {
        // Direct return to Dashboard without changing URL
        setViewMode('overview');
        setSelectedProject(null);
      } else {
        // Return to List View
        setViewMode('list');
        setSelectedProject(null);
      }
    } 
    // Handle backing out of the List/Notification views
    else if (viewMode === 'list' || viewMode === 'notifications') {
      if (location.state?.fromOverview) {
        navigate('/client-dashboard');
      }
    }
  };

  return (
    <div className="w-full h-full">
      
      {/* 1. OVERVIEW VIEW */}
      {viewMode === 'overview' && (
        <DynamicDashboard 
          onViewAllProjects={handleViewAllProjects}
          onSelectProject={handleSelectProject} 
          onViewAllActivity={handleViewAllActivity} 
        />
      )}

      {/* 2. LIST VIEW */}
      {viewMode === 'list' && (
        <ProjectDashboard 
          onSelectProject={handleSelectProject}
          onBack={location.state?.fromOverview ? handleBack : undefined} 
        />
      )}

      {/* 3. NOTIFICATIONS VIEW */}
      {viewMode === 'notifications' && (
        <div className="w-full h-full flex flex-col bg-gray-50">
           {location.state?.fromOverview && (
             <div className="px-6 pt-6 pb-2 flex-shrink-0">
               <button 
                 onClick={handleBack} 
                 className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
               >
                  <ArrowLeft size={20} />
                  <span className="text-sm font-medium">Back to Dashboard</span>
               </button>
             </div>
           )}
           <div className="flex-1 overflow-y-auto">
             <Notifications />
           </div>
        </div>
      )}

      {/* 4. DETAIL VIEW */}
      {viewMode === 'detail' && selectedProject && (
        <FullProjectDashboard 
          project={selectedProject} 
          onBack={handleBack} 
        />
      )}
    </div>
  );
};

export default DashboardMain;