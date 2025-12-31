import React, { useState, useEffect } from "react";
import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

// -- Imports --
import DashboardView from "./DashboardView"; // The Overview
import JobsDashboard from "../../Jobs/JobDahboard"; // The List View
import FullProjectDashboard from "../../Jobs/FullJobsDashboard"; // The Detail View
import Notifications from "../../../Pages/Notifications/Notifications";

const Daashboardmain = () => {
  // 1. Fixed state naming to be consistent
  const [viewMode, setViewMode] = useState('overview');
  const [selectedJob, setSelectedJob] = useState(null);
  const [originView, setOriginView] = useState('overview');

  // 2. Fixed: Hooks must be called as functions
  const location = useLocation();
  const navigate = useNavigate();

  // --- SYNC STATE WITH URL ---
  useEffect(() => {
    const path = location.pathname;
    
    // Adjusted logic to look for '/jobs' based on your imports
    if (path.endsWith('/jobs')) {
      setViewMode('list');
      setSelectedJob(null);
    } else if (path.endsWith('/notifications')) {
      setViewMode('notifications');
      setSelectedJob(null);
    } else {
      // Only reset to overview if we aren't currently viewing details
      if (viewMode !== 'detail') {
        setViewMode('overview');
        setSelectedJob(null);
      }
    }
  }, [location.pathname]); // Removed viewMode from dependency to avoid loops

  // --- NAVIGATION ACTIONS ---
  
  const handleViewAllJobs = () => {
    // Navigate to 'jobs' instead of 'projects'
    navigate('jobs', { state: { fromOverview: true } });
  };

  const handleViewAllActivity = () => {
    navigate('notifications', { state: { fromOverview: true } });
  };

  // Switch to Detail View
  const handleSelectJob = (job) => {
    setOriginView(viewMode);
    setSelectedJob(job);
    setViewMode('detail');
  };

  // Smart Back Button
  const handleBack = () => {
    if (viewMode === 'detail') {
      if (originView === 'overview') {
        setViewMode('overview');
        setSelectedJob(null);
      } else {
        setViewMode('list');
        setSelectedJob(null);
      }
    } else if (viewMode === 'list' || viewMode === 'notifications') {
      if (location.state?.fromOverview) {
        // Assuming your main route is something like /dashboard or /freelancer-dashboard
        // You might need to adjust this path
        navigate(-1); 
      }
    }
  };

  return (
    <div className="w-full h-full">
      
      {/* 1. OVERVIEW VIEW */}
      {viewMode === 'overview' && (
        <DashboardView 
          onViewAllJobs={handleViewAllJobs}
          onSelectJob={handleSelectJob}
          onViewAllActivity={handleViewAllActivity}
        />
      )}

      {/* 2. LIST VIEW */}
      {viewMode === 'list' && (
        <JobsDashboard 
          onSelectJob={handleSelectJob}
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

      {/* 4. DETAIL VIEW */}
      {viewMode === 'detail' && selectedJob && (
        <FullProjectDashboard 
          // Note: I am passing 'project' here because you are reusing the 
          // FullProjectDashboard component. If it expects a 'job' prop, change this to job={selectedJob}
          project={selectedJob} 
          onBack={handleBack} 
        />
      )}

    </div>
  );
};

export default Daashboardmain;