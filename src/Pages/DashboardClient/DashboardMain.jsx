import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react'; 
import { useLocation, useNavigate } from 'react-router-dom'; 

// --- IMPORTS ---
// Ensure these match your actual file paths
import DynamicDashboard from './ProjectReport'; 
import JobsDashboard from '../../Sections/Client Side/Projects/ProjectDashboard'; // The List View (File 2)
import FullJobsDashboard from '../../Sections/Client Side/Projects/Projects'; // The Full Dashboard (File 3)
import Notifications from '../Notifications/Notifications'; 

const DashboardMain = () => {
  const [viewMode, setViewMode] = useState('overview');
  const [selectedProject, setSelectedProject] = useState(null);
  const [originView, setOriginView] = useState('overview');

  const location = useLocation();
  const navigate = useNavigate();

  // --- SYNC STATE WITH URL ---
  useEffect(() => {
    const path = location.pathname;
    if (path.endsWith('/projects')) {
      setViewMode('list');
      setSelectedProject(null);
    } else if (path.endsWith('/notifications')) {
      setViewMode('notifications');
      setSelectedProject(null);
    } else {
      // Only reset to overview if we aren't currently viewing details
      if(viewMode !== 'detail') {
          setViewMode('overview');
          setSelectedProject(null);
      }
    }
  }, [location.pathname]);

  // --- NAVIGATION ACTIONS ---
  const handleViewAllProjects = () => {
    navigate('projects', { state: { fromOverview: true } }); 
  };

  const handleViewAllActivity = () => {
    navigate('notifications', { state: { fromOverview: true } });
  };

  // --- CRITICAL: This switches the view to the Full Dashboard ---
  const handleSelectProject = (project) => {
    setOriginView(viewMode); 
    setSelectedProject(project);
    setViewMode('detail'); // This triggers the FullJobsDashboard render
  };

  const handleBack = () => {
    if (viewMode === 'detail') {
      if (originView === 'overview') {
        setViewMode('overview');
        setSelectedProject(null);
      } else {
        setViewMode('list');
        setSelectedProject(null);
      }
    } else if (viewMode === 'list' || viewMode === 'notifications') {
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
        <JobsDashboard 
          // Pass the parent's handler down to the list
          onSelectProject={handleSelectProject}
          onBack={location.state?.fromOverview ? handleBack : undefined} 
        />
      )}

      {/* 3. NOTIFICATIONS VIEW */}
      {viewMode === 'notifications' && (
        <div className="w-full h-full flex flex-col bg-gray-50">
           {location.state?.fromOverview && (
             <div className="px-6 pt-6 pb-2 flex-shrink-0">
               <button onClick={handleBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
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

      {/* 4. DETAIL VIEW (The Full Dashboard) */}
      {viewMode === 'detail' && selectedProject && (
        <FullJobsDashboard 
          project={selectedProject} 
          onBack={handleBack} 
        />
      )}
    </div>
  );
};

export default DashboardMain;