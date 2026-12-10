import { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  LayoutDashboard, 
  List, 
  Rocket, 
  TrendingUp, 
  Code, 
  ShoppingCart,
  Utensils,
  Briefcase,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  ChevronRight,
  Bot,
  X,
  Sparkles,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import AISidebarChat from '../Client Assistant/SideAsssistant';
import ProjectManagerSidebar from '../Client Assistant/SidePMAgent';
import { useNavigate } from 'react-router-dom';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { extractProjectsFromResponses } from '../../../utils/api/projectAdapters';
import {
  computeRelativeActivity,
  computeTaskCompletion,
  deduplicateMembers,
  formatCurrency,
  formatShortDate,
  normalizeHealthState,
  resolveSchedule,
  useLiveServerClock,
} from '../../../utils/analytics/metrics';

// --- MODIFIED: EmptyProjectsState now accepts and uses onBack ---

const EmptyProjectsState = ({ onOpenSidebar }) => {
  const handleNewProject = () => {
    if (onOpenSidebar) {
      onOpenSidebar();
    }
  };

  return (
    <div className="w-full h-full bg-gray-50 overflow-y-auto">
      <div className="w-full px-3 sm:px-4 md:px-6 py-4 md:py-6">

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 md:mb-6 gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Projects</h1>
            <p className="text-xs sm:text-sm text-gray-600">Manage your projects and track their progress.</p>
          </div>
        </div>

        <div className="flex items-center justify-center min-h-[400px] md:min-h-[500px] bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="text-center px-4">
            <div className="flex justify-center mb-6">
              <div className="flex items-end justify-center gap-3 h-16">
                <div className="w-1 bg-gray-200 rounded-t" style={{ height: '50%' }}></div>
                <div className="w-1 bg-gray-300 rounded-t" style={{ height: '75%' }}></div>
                <div className="w-1 bg-gray-200 rounded-t" style={{ height: '90%' }}></div>
              </div>
            </div>

            <p className="text-gray-700 text-sm md:text-base font-medium mb-2">
              No projects yet
            </p>
            <p className="text-gray-500 text-xs sm:text-sm mb-6 md:mb-8">
              Start your first project to organize teams, milestones, and deliverables.
            </p>

            <button
              onClick={handleNewProject}
              className="inline-flex items-center gap-2 px-5 md:px-6 py-2.5 md:py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 text-sm"
            >
              <Plus className="w-4 h-4 md:w-5 md:h-5" />
              New Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};



const ProjectDashboard = () => {
  const [projectsData, setProjectsData] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('tile');
  
  // UI State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showFAB, setShowFAB] = useState(true);
  const [fabTimeout, setFabTimeout] = useState(null);
  const [selectedAssistant, setSelectedAssistant] = useState('client');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { responseData, errorMessage, isLoading, refetch } =
    useAxiosGetRequest('projects/summary_cards');
  const navigate = useNavigate();
  const nowMs = useLiveServerClock(responseData?.server_now);

  const toggleChat = () => setIsChatOpen(prev => !prev);

  const onSelectProject = (projectObj)=>{
    const id = projectObj?.id ?? projectObj?.project_id;
    if (!id) return;
    sessionStorage.setItem('PROJECT_ID', id);
    navigate(`/client-dashboard/projects/${id}`);
  };

  // Normalize projects strictly from backend data & PRD Ch. 14 helpers (no fabricated budget or client-side risk rules)
  const normalizedProjects = useMemo(() => {
    const rawList = extractProjectsFromResponses(responseData, null);
    return rawList.map((project) => {
      const taskStats = computeTaskCompletion(project?.analytics, project?.tasks);
      const schedule = resolveSchedule(project);
      const teamMembers = deduplicateMembers(
        project?.members?.length ? project.members : project?.teams || project?.jobs
      );
      const memberCount =
        project?.member_count ??
        project?.analytics?.team_size ??
        teamMembers.length;
      const healthKey = normalizeHealthState(
        project?.analytics?.health_state ?? project?.health_state
      );
      const lastActivityTs =
        project?.last_activity_at || project?.analytics?.last_activity_at || null;
      return {
        ...project,
        title: project?.project_title || project?.title || 'Untitled Project',
        companyName: project?.workspace_name || project?.companyName || '',
        teamMembers,
        memberCount,
        taskStats,
        schedule,
        dueDateLabel: formatShortDate(schedule?.due_at, true) || 'Unavailable',
        dueDateShort: formatShortDate(schedule?.due_at, false) || 'Unavailable',
        healthKey,
        isAtRisk: healthKey === 'at-risk' || healthKey === 'overdue',
        lastActivityLabel: computeRelativeActivity(lastActivityTs, nowMs),
      };
    });
  }, [responseData, nowMs]);

  useEffect(() => {
    setProjectsData(normalizedProjects);
  }, [normalizedProjects]);

  const handleChatAction = (action) => {
    if (action === 'start') {
      console.log('Start new project');
    } else if (action === 'demo') {
      console.log('Watch demo clicked');
    }
  };

  const handleAssistantSelect = (assistant) => {
    setSelectedAssistant(assistant);
    setIsDropdownOpen(false);
  };

  const getAssistantName = () => {
    return selectedAssistant === 'client' ? 'Client Assistant' : 'Project Manager';
  };

  useEffect(() => {
    let filtered = normalizedProjects;
    if (activeTab === 'in_progress') {
      filtered = filtered.filter((p) => {
        const s = String(p.status || '').toLowerCase();
        return (
          s === 'in_progress' ||
          s === 'in-progress' ||
          s === 'ongoing' ||
          s === 'active' ||
          s === 'on-track'
        );
      });
    } else if (activeTab === 'completed') {
      filtered = filtered.filter((p) => {
        const s = String(p.status || '').toLowerCase();
        return s === 'completed' || s === 'achieved' || p.healthKey === 'completed';
      });
    } else if (activeTab === 'at_risk') {
      filtered = filtered.filter((p) => p.isAtRisk);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          (p.project_title || '').toLowerCase().includes(q) ||
          (p.companyName || '').toLowerCase().includes(q)
      );
    }

    setFilteredProjects(filtered);
  }, [activeTab, searchQuery, normalizedProjects]);



  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.relative')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  useEffect(() => {
    const handleMouseMove = () => {
      setShowFAB(true);
      if (fabTimeout) {
        clearTimeout(fabTimeout);
      }
      const timeout = setTimeout(() => {
        setShowFAB(false);
      }, 3000);
      setFabTimeout(timeout);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (fabTimeout) {
        clearTimeout(fabTimeout);
      }
    };
  }, [fabTimeout]);

  const renderIcon = (iconType) => {
    const iconProps = { size: 24 };
    switch (iconType) {
      case 'utensils': return <Utensils {...iconProps} className="text-purple-600" />;
      case 'code': return <Code {...iconProps} className="text-green-600" />;
      case 'trending': return <TrendingUp {...iconProps} className="text-orange-600" />;
      case 'shopping': return <ShoppingCart {...iconProps} className="text-blue-600" />;
      case 'rocket': return <Rocket {...iconProps} className="text-pink-600" />;
      default: return <Briefcase {...iconProps} className="text-indigo-600" />;
    }
  };

  const getIconBgColor = (iconType) => {
    switch (iconType) {
      case 'utensils': return 'bg-purple-100';
      case 'code': return 'bg-green-100';
      case 'trending': return 'bg-orange-100';
      case 'shopping': return 'bg-blue-100';
      case 'rocket': return 'bg-pink-100';
      default: return 'bg-indigo-100';
    }
  };

  const getStatusBadge = (project) => {
    if (project.isAtRisk) {
      return (
        <span className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-medium text-red-600 bg-red-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full whitespace-nowrap">
          <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
          <span>At Risk</span>
        </span>
      );
    }
    if (project.status === 'completed') {
      return (
        <span className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-medium text-green-600 bg-green-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full whitespace-nowrap">
          <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
          <span>Completed</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-medium text-blue-600 bg-blue-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full whitespace-nowrap">
        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
        <span>In Progress</span>
      </span>
    );
  };

  const formatTaskNumber = (num) => {
    return num?.toString().padStart(2, '0');
  };

  const TileView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
      {filteredProjects?.map((project, index) => {
         return <div 
          key={index} 
          className="bg-white rounded-lg max-w-86 shadow-sm border border-gray-200 p-2 mb-6"
          >
          <div className="bg-white p-3 sm:p-4 lg:p-6 border-b border-gray-200">
            <div className="flex items-start  mb-2 sm:mb-3 gap-2">
              <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                <div className={`${getIconBgColor(project.icon)} rounded-lg  p-2 sm:p-2.5 lg:p-3 flex-shrink-0`}>
                  <div className="w-3 h-3 sm:w-4 sm:h-4 items-center flex">
                    {renderIcon(project.icon)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm sm:text-base text-gray-900 line-clamp-1 mb-0.5 sm:mb-1">
                    {project.project_title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">
                    {project.companyName}
                  </p>
                </div>
              </div>
              <div className="flex-shrink-0">
                {getStatusBadge(project)}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div className="bg-[#F9FAFB] p-3 sm:p-4 lg:p-6 flex flex-col flex-1">
            <div className="flex items-center justify-between mb-3 sm:mb-4 lg:mb-6 gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                <div className="flex -space-x-1.5 sm:-space-x-2 flex-shrink-0">
                  {project?.teamMembers?.slice(0, 3).map((member, idx) => (
                    <div
                      key={member?.id || idx}
                      className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white flex items-center justify-center text-white text-[9px] sm:text-[10px] lg:text-xs font-medium"
                      title={`${member?.firstname || ''} ${member?.lastname || ''}`.trim()}
                    >
                      {member?.firstname?.[0]?.toUpperCase()}
                      {member?.lastname?.[0]?.toUpperCase()}
                    </div>
                  ))}
                  {project?.teamMembers?.length > 3 && (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 text-[9px] sm:text-[10px] lg:text-xs font-medium">
                      +{project.teamMembers.length - 3}
                    </div>
                  )}
                </div>
                <span className="text-[10px] sm:text-xs text-gray-600 truncate">
                  {project?.memberCount || 0}{' '}
                  {(project?.memberCount || 0) === 1 ? 'member' : 'members'}
                </span>
              </div>
              <span className="text-[10px] sm:text-xs text-gray-500 whitespace-nowrap flex-shrink-0">
                {project.lastActivityLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4 mb-3 sm:mb-4 lg:mb-6">
              <div className="border border-gray-200 bg-white rounded-md sm:rounded-lg p-2 sm:p-2.5 lg:p-3 text-center min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5 sm:mb-1 truncate">Allocated Budget</p>
                <p className="font-semibold text-gray-900 text-[10px] sm:text-xs lg:text-sm break-words leading-tight">
                  {formatCurrency(project?.budget)}
                </p>
              </div>
              <div className="border border-gray-200 rounded-md sm:rounded-lg bg-white p-2 sm:p-2.5 lg:p-3 text-center min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5 sm:mb-1 truncate">Tasks</p>
                <p className="font-semibold text-gray-900 text-[10px] sm:text-xs lg:text-sm leading-tight">
                  {formatTaskNumber(project?.taskStats?.completed)}/{formatTaskNumber(project?.taskStats?.total)}
                </p>
              </div>
              <div className="border border-gray-200 bg-white rounded-md sm:rounded-lg p-2 sm:p-2.5 lg:p-3 text-center min-w-0">
                <p className="text-[10px] sm:text-xs text-gray-500 mb-0.5 sm:mb-1 truncate">Due</p>
                <p className="font-semibold text-gray-900 text-[10px] sm:text-xs lg:text-sm leading-tight break-words">
                  {project.dueDateShort}
                </p>
              </div>
            </div>

            <div className="flex gap-4 justify-end">
              <button 
                onClick={() => onSelectProject(project)}
                className="px-2 sm:px-4 lg:px-4 py-2 sm:py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-xs sm:text-sm"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      })}
    </div>
  );

  const LineView = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Project</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Company</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Budget</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Due Date</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Team</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Tasks</th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredProjects?.map((project) => (
              <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`${getIconBgColor(project.icon)} rounded-lg p-2 flex-shrink-0`}>
                      {renderIcon(project.icon)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{project?.title}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-gray-600">{project?.companyName}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(project?.budget)}</p>
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(project)}
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-gray-600">
                    {project.dueDateLabel}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex -space-x-2">
                    {project?.teamMembers?.slice(0, 3).map((member, idx) => (
                      <div
                        key={member.id || idx}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                        title={`${member.firstname} ${member.lastname}`}
                      >
                        {member.firstname?.[0]?.toUpperCase()}{member.lastname?.[0]?.toUpperCase()}
                      </div>
                    ))}
                    {project?.teamMembers?.length > 3 && (
                      <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 text-xs font-medium">
                        +{project?.teamMembers?.length - 3}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-gray-600">
                    {formatTaskNumber(project?.taskStats?.completed)}/{formatTaskNumber(project?.taskStats?.total)}
                  </p>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="inline-flex items-center justify-center text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden divide-y divide-gray-200">
        {filteredProjects?.map((project) => (
          
          <div key={project.id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={`${getIconBgColor(project.icon)} rounded-lg p-2 flex-shrink-0`}>
                  <div className="w-5 h-5">
                    {renderIcon(project.icon)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 line-clamp-1 mb-1">
                    {project.title}
                  </h3>
                  <p className="text-xs text-gray-500">{project.companyName}</p>
                </div>
              </div>
              {getStatusBadge(project)}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Allocated Budget</p>
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(project?.budget)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Tasks</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatTaskNumber(project?.taskStats?.completed)}/{formatTaskNumber(project?.taskStats?.total)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Due Date</p>
                <p className="text-sm font-semibold text-gray-900">
                  {project.dueDateShort}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Team</p>
                <div className="flex -space-x-1.5">
                  {project.teamMembers.slice(0, 3).map((member, idx) => (
                    <div
                      key={member.id || idx}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 border-2 border-white flex items-center justify-center text-white text-[9px] font-medium"
                    >
                      {member.firstname?.[0]?.toUpperCase()}{member.lastname?.[0]?.toUpperCase()}
                    </div>
                  ))}
                  {project.teamMembers.length > 3 && (
                    <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 text-[9px] font-medium">
                      +{project.teamMembers.length - 3}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectProject(project)}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm cursor-pointer"
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading projects...</p>
        </div>
      </div>
    );
  }


  return (
    <div className="w-full h-full bg-gray-50 third-font flex overflow-hidden">
      {/* Main Dashboard Content */}
      <div className="flex-1 flex flex-col overflow-hidden pt-10">
        
        {!responseData && errorMessage?.message ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="bg-white rounded-xl p-8 shadow-sm border border-red-100 text-center max-w-md w-full">
              <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Unable to load projects
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                {errorMessage?.response?.data?.error_message ||
                  errorMessage?.message ||
                  'Failed to load project summary cards.'}
              </p>
              <button
                type="button"
                onClick={refetch}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          </div>
        ) : projectsData?.length === 0 ? (
           // MODIFIED: Passed onBack so empty state can also go back
           <EmptyProjectsState 
             onOpenSidebar={() => setIsChatOpen(true)} 
           />

        ) : (
           // RENDER MAIN DASHBOARD IF PROJECTS EXIST
           <div className="flex-1 overflow-y-auto">
             <div className="w-full px-3 sm:px-4 md:px-6 py-4 md:py-6 pb-24">
               <div className="flex flex-col gap-4 mb-6">
                 {/* Only show if onBack exists */}

                 <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                   <div>
                     <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Projects</h1>
                     <p className="text-xs sm:text-sm text-gray-600">Manage your projects and track their progress.</p>
                   </div>
                 </div>
               </div>
   
               {/* White container with borders */}
               <div className="bg-white rounded-lg shadow-sm border h-full border-gray-100 overflow-hidden">
                 {/* Tabs and search Section */}
                 <div className="px-3 sm:px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
                   <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 md:gap-4">
                     {/* Tabs - Scrollable on mobile */}
                     <div className="overflow-x-auto -mx-3 px-3 sm:-mx-4 sm:px-4 md:mx-0 md:px-0">
                       <div className="flex items-center gap-2 min-w-max">
                         <button
                           onClick={() => setActiveTab('all')}
                           className={`px-3 md:px-4 py-2 font-medium text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap ${
                             activeTab === 'all' 
                               ? 'text-blue-600 bg-blue-50' 
                               : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                           }`}
                         >
                           All Projects
                         </button>
                         <button
                           onClick={() => setActiveTab('in_progress')}
                           className={`px-3 md:px-4 py-2 font-medium text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap ${
                             activeTab === 'in_progress' 
                               ? 'text-blue-600 bg-blue-50' 
                               : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                           }`}
                         >
                           In Progress
                         </button>
                         <button
                           onClick={() => setActiveTab('completed')}
                           className={`px-3 md:px-4 py-2 font-medium text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap ${
                             activeTab === 'completed' 
                               ? 'text-blue-600 bg-blue-50' 
                               : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                           }`}
                         >
                           Completed
                         </button>
                         <button
                           onClick={() => setActiveTab('at_risk')}
                           className={`px-3 md:px-4 py-2 font-medium text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap ${
                             activeTab === 'at_risk' 
                               ? 'text-blue-600 bg-blue-50' 
                               : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                           }`}
                         >
                           At Risk
                         </button>
                       </div>
                     </div>
   
                     {/* Search and View Controls */}
                     <div className="flex items-center gap-2">
                       <div className="relative flex-1 sm:flex-initial">
                         <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                         <input
                           type="text"
                           placeholder="Search Project"
                           value={searchQuery}
                           onChange={(e) => setSearchQuery(e.target.value)}
                           className="w-full sm:w-auto pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm"
                         />
                       </div>
                       <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0">
                         <Filter size={18} className="text-gray-600" />
                       </button>
                       <button 
                         onClick={() => setViewMode('tile')}
                         className={`p-2 border rounded-lg transition-colors flex-shrink-0 ${
                           viewMode === 'tile' 
                             ? 'border-blue-600 bg-blue-50' 
                             : 'border-gray-300 hover:bg-gray-50'
                         }`}
                       >
                         <LayoutDashboard size={18} className={viewMode === 'tile' ? 'text-blue-600' : 'text-gray-600'} />
                       </button>
                       <button 
                         onClick={() => setViewMode('line')}
                         className={`p-2 border rounded-lg transition-colors flex-shrink-0 ${
                           viewMode === 'line' 
                             ? 'border-blue-600 bg-blue-50' 
                             : 'border-gray-300 hover:bg-gray-50'
                         }`}
                       >
                         <List size={18} className={viewMode === 'line' ? 'text-blue-600' : 'text-gray-600'} />
                       </button>
                     </div>
                   </div>
                 </div>
   
                 {/* Projects Content Area */}
                 <div className="px-3 sm:px-4 md:px-6 py-4 md:py-6">
                   {filteredProjects?.length === 0 ? (
                     <div className="text-center py-12">
                       <p className="text-gray-500">No projects found</p>
                     </div>
                   ) : (
                     viewMode === 'tile' ? <TileView /> : <LineView />
                   )}
                 </div>
               </div>
             </div>
           </div>
        )}
      </div>

      {/* Right Side Chat Assistant */}
      {isChatOpen && (
        <div className="hidden lg:flex lg:w-96 h-full bg-white border-l border-gray-200 flex-col pt-4">
          <div className="p-2 pt-10 border-b border-gray-200 flex-shrink-0">
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
              >
                <span className="flex items-center gap-2">
                  <Bot size={16} className="text-blue-600" />
                  {getAssistantName()}
                </span>
                <ChevronDown size={16} className={`text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden">
                  <button
                    onClick={() => handleAssistantSelect('client')}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                      selectedAssistant === 'client' ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <Bot size={16} className={selectedAssistant === 'client' ? 'text-blue-600' : 'text-gray-500'} />
                    <span className="font-medium">Client Assistant</span>
                    {selectedAssistant === 'client' && (
                      <CheckCircle size={14} className="ml-auto text-blue-600" />
                    )}
                  </button>
                  <button
                    onClick={() => handleAssistantSelect('manager')}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                      selectedAssistant === 'manager' ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <Briefcase size={16} className={selectedAssistant === 'manager' ? 'text-blue-600' : 'text-gray-500'} />
                    <span className="font-medium">Project Manager</span>
                    {selectedAssistant === 'manager' && (
                      <CheckCircle size={14} className="ml-auto text-blue-600" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {selectedAssistant === 'client' ? (
              <AISidebarChat 
                onClose={toggleChat}
                onActionClick={handleChatAction}
                className="w-full h-full"
              />
            ) : (
              <ProjectManagerSidebar 
                userId={localStorage.getItem('user_id')}
                projectId={filteredProjects[0]?.id}
                assistantName="Project Manager"
                assistantAvatar="PM"
                onClose={toggleChat}
                className="w-full h-full"
              />
            )}
          </div>
        </div>
      )}

      {/* Pulsing indicator - Hides when Chat is Open */}
      {!showFAB && !isChatOpen && (
        <div className="fixed bottom-12 right-12 z-40 pointer-events-none">
          <div className="relative w-6 h-6">
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-pulse opacity-50"></div>
            <div className="absolute inset-0 m-auto w-3 h-3 bg-blue-600 rounded-full"></div>
          </div>
        </div>
      )}

      {/* Chat Toggle FAB - Hides when Chat is Open */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        onMouseEnter={() => setShowFAB(true)}
        className={`fixed bottom-16 right-16 w-14 h-14 bg-blue-600 rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-all duration-300 z-50 ${
          showFAB && !isChatOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
        aria-label={isChatOpen ? "Close chat" : "Open chat"}
      >
        <Bot className="text-white" size={24} />
      </button>

      {/* Mobile Chat Overlay */}
      {isChatOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setIsChatOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Sparkles className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Project Assistant</h3>
                    <p className="text-xs text-gray-500">
                      {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="text-gray-500 hover:text-gray-700 p-1"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <AISidebarChat 
                assistantName="Project Assistant"
                onActionClick={handleChatAction}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDashboard;