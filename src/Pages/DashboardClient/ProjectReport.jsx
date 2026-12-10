import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Calendar, DollarSign, Bot, ArrowRight, Briefcase, CheckCircle, Sparkles, X, Mail, Bell, AlertCircle, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../../Components/socket';
import AISidebarChat from '../../Sections/Client Side/Client Assistant/SideAsssistant';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import useProfile from '../../hooks/useProfile';
import { ASSISTANT_ID } from '../../utils/chat/chatConstant';
import usePost from '../../hooks/services/usePost';
import Modal from '../../utils/modal/modal';
import { toast } from 'react-toastify';
import FileDropZone from '../../utils/file/FileDropZone';
import useZone from '../../utils/file/useZone';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';
import TableComponent from '../../utils/table/TableComponent';
import Pagination from '../../utils/components/pagination';
import {
  extractDashboardContext,
  extractProjectsFromResponses,
} from '../../utils/api/projectAdapters';
import {
  computeObjectiveTimeBar,
  computeRelativeActivity,
  computeRelativeDeadline,
  formatCurrency,
  formatPercent,
  formatShortDate,
  isFiniteNumber,
  normalizeHealthState,
  resolveSchedule,
  sumAllocatedBudget,
  useLiveServerClock,
} from '../../utils/analytics/metrics';

const EMPLOYEE_URL = 'employee';
const DynamicDashboard = () => {
  const [notifications, setNotifications] = useState([]);
  const [aiAssistanceList, setAiAssistantList] = useState([{ id: 1, agentName: 'Client Assistant', agentType: ASSISTANT_ID }]);
  const [isAssistantOpen, setisAiAssistantOpen] = useState(false);
  const [assistantType, setAssistantType] = useState({ id: 1, agentName: 'Client Assistant', agentType: ASSISTANT_ID });
  const [inviteTeam, setInviteTeam] = useState(false);
  const [viewEmployee, setViewEmployee] = useState(false);
  const [multipleInvite, setMultipleInvite] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeRecords, setEmployeeRecords] = useState([]);
  const formRef = useRef(null);
  const { file, handleSetFile } = useZone();
  const [inviteTeamMember, setInviteTeamMember] = useState({
    email: '',
    firstname: '',
    lastname: '',
    role: ''
  });

  const [metaData, setMetaData] = useState({
    total: 0,
    page: 1,
    per_page: 10,
  });

  const navigate = useNavigate();
  const { postData, loading, success } = usePost();

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showFAB, setShowFAB] = useState(true);
  const [fabTimeout, setFabTimeout] = useState(null);
  const { profileData } = useProfile();
  const request = useAxiosPrivate();

  const {
    responseData: dashboardResponse,
    errorMessage: dashboardError,
    isLoading: isDashboardLoading,
    refetch: refetchDashboard,
  } = useAxiosGetRequest('dashboard');

  const {
    responseData: summaryCardsResponse,
    errorMessage: summaryCardsError,
    isLoading: isSummaryLoading,
    refetch: refetchSummaryCards,
  } = useAxiosGetRequest('projects/summary_cards');

  const {
    responseData: notificationsResponse,
  } = useAxiosGetRequest('notifications?per_page=5');

  const projectList = useMemo(
    () => extractProjectsFromResponses(summaryCardsResponse, dashboardResponse),
    [summaryCardsResponse, dashboardResponse]
  );

  const dashboardContext = useMemo(
    () => extractDashboardContext(dashboardResponse, summaryCardsResponse),
    [dashboardResponse, summaryCardsResponse]
  );

  const isLoading =
    (isDashboardLoading || isSummaryLoading) &&
    !dashboardResponse &&
    !summaryCardsResponse;

  const hasFatalError =
    !isLoading &&
    !dashboardResponse &&
    !summaryCardsResponse &&
    Boolean(dashboardError?.message || summaryCardsError?.message);

  const nowMs = useLiveServerClock(dashboardContext.serverNow);

  // --- NOTIFICATION HELPERS ---
  const getNotificationConfig = (type) => {
    switch (type) {
      case 'interview':
        return { icon: <Mail size={20} className="text-blue-500" />, title: 'Interview Request', bg: 'bg-blue-50' };
      case 'payment':
        return { icon: <CheckCircle size={20} className="text-green-500" />, title: 'Payment Received', bg: 'bg-green-50' };
      case 'project':
        return { icon: <Briefcase size={20} className="text-purple-500" />, title: 'Project Update', bg: 'bg-purple-50' };
      default:
        return { icon: <Bell size={20} className="text-gray-500" />, title: 'System Notification', bg: 'bg-gray-50' };
    }
  };

  const toggleChat = () => setIsChatOpen(prev => !prev);

  // --- HELPERS (PRD Chapter 14 compliant) ---
  const getTimeAgo = (dateInput) => computeRelativeActivity(dateInput, nowMs);

  const viewAllProjects = () => {
    navigate('projects');
  };

  // Portfolio aggregates derived strictly from recorded backend fields & PRD Ch. 14 rules
  const portfolioSummary = useMemo(() => {
    const list = projectList;
    const seenIds = new Set();
    let activeCount = 0;
    let completedCount = 0;
    const deadlineItems = [];

    list.forEach((project, idx) => {
      const pid = project?.id ?? idx;
      if (seenIds.has(pid)) return;
      seenIds.add(pid);

      const schedule = resolveSchedule(project);
      const statusNorm = String(project?.status || '').trim().toLowerCase();
      const healthKey = normalizeHealthState(
        project?.analytics?.health_state ?? project?.health_state
      );
      const isCompleted =
        schedule?.is_completed === true ||
        statusNorm === 'completed' ||
        statusNorm === 'achieved' ||
        healthKey === 'completed';

      if (isCompleted) {
        completedCount += 1;
      } else if (statusNorm !== 'archived') {
        activeCount += 1;
        if (schedule?.due_at || healthKey === 'at-risk' || healthKey === 'overdue') {
          deadlineItems.push({
            ...project,
            schedule,
            healthKey,
            dueMs: schedule?.due_at ? Date.parse(schedule.due_at) : Number.POSITIVE_INFINITY,
          });
        }
      }
    });

    // Sort open projects with valid deadlines earliest-first (keeping overdue work at top per PRD 14.7)
    deadlineItems.sort((a, b) => a.dueMs - b.dueMs);
    const { total: computedBudget } = sumAllocatedBudget(list);

    const serverSummary = dashboardContext.summary;
    const activeProjectsCount =
      list.length > 0
        ? activeCount
        : serverSummary.activeProjects ?? activeCount;
    const completedProjectsCount =
      list.length > 0
        ? completedCount
        : serverSummary.completedProjects ?? completedCount;
    const resolvedBudget =
      computedBudget !== null
        ? computedBudget
        : serverSummary.allocatedBudget ?? null;
    const computedDeadlinesCount = deadlineItems.filter(
      (p) =>
        p.healthKey === 'at-risk' ||
        p.healthKey === 'overdue' ||
        Number.isFinite(p.dueMs)
    ).length;

    return {
      activeProjects: activeProjectsCount,
      completedProjects: completedProjectsCount,
      allocatedBudget: resolvedBudget,
      upcomingDeadlineCount:
        deadlineItems.length > 0
          ? computedDeadlinesCount
          : serverSummary.upcomingDeadlinesCount ?? computedDeadlinesCount,
      deadlineProjects: deadlineItems,
    };
  }, [projectList, dashboardContext.summary]);

  const {
    activeProjects,
    completedProjects,
    allocatedBudget,
    upcomingDeadlineCount: upcomingDeadline,
    deadlineProjects: highRiskProjects,
  } = portfolioSummary;

  const handleProject = (id) => {
    sessionStorage.setItem('PROJECT_ID', id);
    navigate(`projects/${id}`);
  };

  const handleInvite = (e) => {
    e.preventDefault();
    if (multipleInvite) {
      if (!file || file.length === 0) {
        toast.error('A csv file must be uploaded.');
      } else {
        const formData = new FormData();
        formData.append('file', file[0]);
        postData(EMPLOYEE_URL, formData);
      }
    } else {
      const { email, firstname, lastname, role } = inviteTeamMember;
      if (!email || !firstname || !lastname || !role) {
        toast.error('All fields must be filled.');
        return;
      }
      postData(EMPLOYEE_URL, { employees: [inviteTeamMember] });
    }
  };

  const handleCloseInvite = (open) => {
    setInviteTeam((p) => p !== open);
  };

  const closeViewEmployeeModal = (open) => {
    setViewEmployee((e) => e !== open);
  };

  const getEmployees = useCallback(async (page = 1, perPage = 10) => {
    setLoadingEmployees(true);
    try {
      const response = await request.get(`${EMPLOYEE_URL}?page=${page}&per_page=${perPage}`);
      if (response.status === 200 || response.status === 201) {
        const { total = 0, per_page = perPage, page: currentPage = page, employees = [] } =
          response.data || {};
        setEmployeeRecords(Array.isArray(employees) ? employees : []);
        setMetaData({
          page: currentPage,
          per_page,
          total,
        });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.error_message ||
          error?.response?.data?.message ||
          'Failed to fetch employee records.'
      );
    } finally {
      setLoadingEmployees(false);
    }
  }, [request]);

  const getActiveUser = (isActive) => {
    if (isActive === false) return 'Offline';
    if (isActive === true) return 'Online';
    return 'Active';
  };

  const columns = [
    { columnLabel: 'Name', render: (row) => <span className='text-sm'> {`${row.firstname || ''} ${row.lastname || ''}`.trim()} </span>, id: 1 },
    { columnLabel: 'Role', render: (row) => <span className='text-sm'> {row.employee_role || row.position || 'Member'} </span>, id: 2 },
    { columnLabel: 'Email', render: (row) => <span className='text-sm'> {row.email} </span>, id: 3 },
    {
      columnLabel: 'Status',
      render: (row) => {
        const status = getActiveUser(row.is_online ?? row.is_active);
        return (
          <span className={`${status === 'Offline' ? 'text-gray-500' : 'text-green-600'} text-sm`}>
            {status}
          </span>
        );
      },
      id: 4,
    },
  ];

  const handlePagination = (page) => {
    getEmployees(page, metaData.per_page);
  };

  const handlePageSize = (per_page) => {
    getEmployees(1, per_page);
  };

  useEffect(() => {
    if (success) {
      setInviteTeam(false);
      formRef.current?.reset();
    }
  }, [success]);

  useEffect(() => {
    if (viewEmployee) {
      getEmployees(metaData.page, metaData.per_page);
    }
  }, [viewEmployee, getEmployees, metaData.page, metaData.per_page]);

  useEffect(() => {
    const agentStacks = new Map();
    projectList.forEach((project, index) => {
      const agent = {
        id: index,
        agentName: `Project Manager ${index + 1}`,
        agentType: project?.agent_stack?.[0],
      };
      agentStacks.set(index, agent);
    });

    setAiAssistantList((prevList) => {
      const agents = [...agentStacks.values()];
      const newAgents = agents.filter(
        (agent) => !prevList.some((p) => p.agentName === agent.agentName)
      );
      return [...prevList, ...newAgents];
    });
  }, [projectList]);

  useEffect(() => {
    const incoming =
      Array.isArray(notificationsResponse?.notifications) &&
      notificationsResponse.notifications.length > 0
        ? notificationsResponse.notifications
        : dashboardContext.recentActivity;

    if (Array.isArray(incoming) && incoming.length > 0) {
      const transformed = incoming.slice(0, 5).map((n) => ({
        ...n,
        time: n.created_at || n.createdAt || n.time || 'Just now',
      }));
      setNotifications(transformed);
    }
  }, [notificationsResponse, dashboardContext.recentActivity]);

  useEffect(() => {
    const handleClientNotification = (newNotification) => {
      setNotifications(prev => {
        const updated = [newNotification, ...prev];
        return updated.slice(0, 5);
      });
    };
    if (socket) socket.on('client_notification', handleClientNotification);
    return () => {
      if (socket) socket.off('client_notification', handleClientNotification);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = () => {
      setShowFAB(true);
      if (fabTimeout) clearTimeout(fabTimeout);
      const timeout = setTimeout(() => setShowFAB(false), 3000);
      setFabTimeout(timeout);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (fabTimeout) clearTimeout(fabTimeout);
    };
  }, [fabTimeout]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = profileData?.firstname;

  return (
    <div className="w-full h-full bg-gray-50 third-font flex overflow-hidden">
      {/* Main Dashboard Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <div className="px-2 md:px-4 py-6 md:py-8">
            <div className="max-w-full mx-auto">

              {/* Header Section */}
              <div className="flex flex-col md:flex-row justify-between md:items-start mb-8 gap-4 px-8 py-10 rounded-xl" style={{ backgroundColor: '#F3F4F6', borderRadius: '8px', border: '0.5px solid #E5E7EB' }}>
                <div style={{ color: '#151B25' }}>
                  <h1 className="text-xl md:text-xl font-semibold mb-2">
                    Welcome back, {firstName}
                  </h1>
                  <p style={{ color: 'inherit' }} className="text-sm">Here's what's happening with your project today.</p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <button className="px-6 py-3 bg-[#2255D7] text-white rounded-lg font-medium hover:bg-blue-600 transition-colors whitespace-nowrap cursor-pointer" onClick={()=> setViewEmployee(true)}>
                    View Employee
                  </button>
                  <button className="px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors whitespace-nowrap cursor-pointer" onClick={()=> setInviteTeam(true)}>
                    Onboard Employee 
                  </button>
                  <Modal open={inviteTeam} onClose={handleCloseInvite} modalTitle={'Onboard Employee'}  >
                    <form className='w-full' ref={formRef} onSubmit={handleInvite} >
                        <div className='flex flex-col gap-2 mt-5'>
                          <div className="flex gap-2 items-center justify-center flex-wrap">
                            <div className='flex flex-col gap-1'>
                              <label htmlFor="email">Email</label>
                              <input type="email" id='email' name='email' className='border border-gray-300 p-2 rounded-lg' onChange={(e)=>{
                                setInviteTeamMember((p)=>{
                                  return {...p, email: e.target.value}
                                })
                              }} />
                            </div>
                            <div className='flex flex-col gap-1'>
                              <label htmlFor="firstnme">FirstName</label>
                              <input type="text" id='firstname' name='firstname' className='border border-gray-300 p-2 rounded-lg' onChange={(e)=>{
                                setInviteTeamMember((p)=>{
                                  return {...p, firstname: e.target.value}
                                })
                              }} />
                            </div>
                          </div>
                          <div className="flex gap-2 items-center justify-center flex-wrap">
                            <div className='flex flex-col gap-1'>
                              <label htmlFor="lastname">LastName</label>
                              <input type="text" id='lastname' name='lastname' className='border border-gray-300 p-2 rounded-lg' onChange={(e)=>{
                                setInviteTeamMember((p)=>{
                                  return {...p, lastname: e.target.value}
                                })
                              }} />
                            </div>
                            <div className='flex flex-col gap-1'>
                              <label htmlFor="role">Role</label>
                              <input type="text" id='role' name='role' className='border border-gray-300 p-2 rounded-lg' onChange={(e)=>{
                                setInviteTeamMember((p)=>{
                                  return {...p, role: e.target.value}
                                })
                              }} />
                            </div>
                          </div>
                          <div>
                            <div className='flex items-center gap-2 px-2'>
                              Onboard Multiple Employee: <div className={` ${multipleInvite ? 'bg-blue-400' : 'bg-transparent'} w-[50px] h-[25px] border border-gray-300 rounded-xl relative flex items-center cursor-pointer transition-color duration-300`} onClick={()=> setMultipleInvite((prev)=> prev =! prev)}>
                                <span className={`${multipleInvite ? 'right-0' : 'left-0'} absolute w-[20px] h-[20px] bg-white rounded-full flex border border-gray-400 px-2 transition-position duration-200`}></span>
                              </div>
                                <p className='text-red-700 w-[300px] text-xs font-bold'>Note : If Multiple member is toggled you do not need to fill the first form just upload a csv file only with EMAIL, FISTNAME, LASTNAME AND ROLE. </p>
                            </div>
                            { multipleInvite && <FileDropZone accept={'.csv'} onFileChange={handleSetFile}/> }
                          </div>
                          <div className='flex items-center justify-center max-w-[400px] m-auto w-full'>
                            <button className='w-full cursor-pointer bg-blue-500 px-2 py-4 rounded-lg border border-transparent text-white' type='submit'>{`${loading ? 'Sending Invite' : 'Send Invite'}`}</button>
                          </div>
                        </div>
                    </form>
                  </Modal>
                  <Modal open={viewEmployee} onClose={closeViewEmployeeModal} modalTitle={'Employees Records'} >
                        {loadingEmployees && <div className="text-center text-sm">Fetching View Employees Records...</div>}
                        {employeeRecords && <TableComponent tableBodyList={employeeRecords} tableHeadList={columns} />}
                        {employeeRecords && <Pagination totalPages={metaData.total} perPage={metaData.per_page} currentPage={metaData.page} 
                          onNext={handlePagination} onPrevious={handlePagination} onPageSizeChange={handlePageSize}/>}
                  </Modal>
                </div>
              </div>

              {hasFatalError ? (
                <div className="bg-white rounded-xl p-10 shadow-sm border border-red-100 text-center max-w-lg mx-auto my-8">
                  <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">
                    Unable to load dashboard data
                  </h2>
                  <p className="text-sm text-gray-600 mb-6">
                    {dashboardError?.response?.data?.error_message ||
                      summaryCardsError?.response?.data?.error_message ||
                      dashboardError?.message ||
                      summaryCardsError?.message ||
                      'We could not fetch your projects from the server.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      refetchDashboard();
                      refetchSummaryCards();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2255D7] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={16} />
                    Retry
                  </button>
                </div>
              ) : projectList.length === 0 ? (
                /* Empty UI */
                <div className="p-16 shadow-sm border third-font h-[70vh] flex items-center justify-center border-gray-100">
                  <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
                    <div className="mb-6">
                      <div className="flex items-end justify-center gap-3 h-10 w-8">
                        <div className="w-4 bg-gray-200 rounded-t" style={{ height: '50%' }}></div>
                        <div className="w-4 bg-gray-300 rounded-t" style={{ height: '75%' }}></div>
                        <div className="w-4 bg-gray-200 rounded-t" style={{ height: '90%' }}></div>
                      </div>
                    </div>
                    <div className='flex flex-col items-center justify-center gap-1'>
                      <h2 className="text-sm font-normal text-[#6B7280] mb-2">Project activity chart would render here</h2>
                      <p className="text-[#9CA3AF] text-xs">Using actual chart library in production</p>
                      <button
                        onClick={() => setIsChatOpen(true)}
                        className="text-[#2255d7] hover:text-blue-800 hover:underline p-2 text-sm font-bold transition-all mt-2"
                      >
                        Click here or the blue chat icon in the bottom right to setup project
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Populated Dashboard UI */
                <>
                  {/* Metrics Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-blue-100 rounded-lg p-3">
                          <Briefcase className="text-blue-600" size={24} />
                        </div>
                      </div>
                      <h3 className="text-gray-600 text-sm font-medium mb-1">Active Projects</h3>
                      <p className="text-3xl font-bold text-gray-900">{activeProjects > 9 ? activeProjects : `0${activeProjects}`}</p>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-green-100 rounded-lg p-3">
                          <CheckCircle className="text-green-600" size={24} />
                        </div>
                      </div>
                      <h3 className="text-gray-600 text-sm font-medium mb-1">Completed Projects</h3>
                      <p className="text-3xl font-bold text-gray-900">{completedProjects > 9 ? completedProjects : `0${completedProjects}`}</p>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-indigo-600 rounded-lg p-3">
                          <DollarSign className="text-white" size={24} />
                        </div>
                      </div>
                      <h3 className="text-gray-600 text-sm font-medium mb-1">Allocated Budget</h3>
                      <p className="text-3xl font-bold text-gray-900">{formatCurrency(allocatedBudget)}</p>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="bg-yellow-500 rounded-lg p-3">
                          <Calendar className="text-white" size={24} />
                        </div>
                      </div>
                      <h3 className="text-gray-600 text-sm font-medium mb-1">Upcoming Deadlines</h3>
                      <p className="text-3xl font-bold text-gray-900">{upcomingDeadline > 9 ? upcomingDeadline : `0${upcomingDeadline}`}</p>
                    </div>
                  </div>

                  {/* Main Content Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">

                    {/* Active Projects List */}
                    <div className="lg:col-span-2 bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Active Projects</h2>
                        <Calendar size={20} className="text-gray-600" />
                      </div>

                      <div className="space-y-0">
                        {projectList.slice(0, 2).map((projectObj, index) => {
                          const schedule = resolveSchedule(projectObj);
                          const timeBar = computeObjectiveTimeBar(schedule, nowMs);
                          const dueDateLabel = formatShortDate(schedule?.due_at, true) || 'Unavailable';
                          const isLast = index === projectList.slice(0, 2).length - 1;
                          const statusNorm = String(projectObj?.status || '').toLowerCase();
                          const healthKey = normalizeHealthState(
                            projectObj?.analytics?.health_state ?? projectObj?.health_state
                          );
                          const statusBadge =
                            statusNorm === 'completed' || statusNorm === 'achieved' || healthKey === 'completed'
                              ? { label: 'Completed', cls: 'bg-green-500' }
                              : healthKey === 'overdue' || statusNorm === 'overdue'
                              ? { label: 'Overdue', cls: 'bg-red-600' }
                              : healthKey === 'at-risk' || statusNorm === 'at-risk'
                              ? { label: 'At Risk', cls: 'bg-amber-500' }
                              : statusNorm === 'ongoing' || statusNorm === 'in-progress' || statusNorm === 'in_progress' || statusNorm === 'on-track' || statusNorm === 'active'
                              ? { label: 'In Progress', cls: 'bg-blue-600' }
                              : { label: projectObj?.status || 'Pending', cls: 'bg-gray-500' };

                          return (
                            <div
                              key={projectObj?.id || index}
                              onClick={() => handleProject(projectObj?.id)}
                              className={`border-t border-gray-100 p-4 hover:bg-blue-50 cursor-pointer transition-colors ${isLast ? 'border-b border-gray-100' : ''}`}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold text-gray-900">{projectObj.project_title}</h3>
                                <span className={`text-xs font-semibold px-3 py-1 rounded-full text-white ${statusBadge.cls}`}>
                                  {statusBadge.label}
                                </span>
                              </div>

                              <div className="mb-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm text-gray-700">Time Used</span>
                                  <span className={`text-sm font-semibold ${timeBar.isOverrun ? 'text-red-600' : isFiniteNumber(timeBar.percent) ? 'text-gray-700' : 'text-gray-400'}`}>
                                    {formatPercent(timeBar.percent)}
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                  <div
                                    className={`${timeBar.isOverrun ? 'bg-red-500' : 'bg-blue-600'} h-full rounded-full transition-all duration-300`}
                                    style={{ width: `${timeBar.trackWidth}%` }}
                                  ></div>
                                </div>
                              </div>

                              <div className="text-sm text-gray-500">
                                Due: {dueDateLabel}
                              </div>
                            </div>
                          );
                        })}

                        <button
                          onClick={viewAllProjects}
                          className="w-full text-center py-3 text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-2 border-t border-gray-100">
                          View all projects <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Recent Activity Section */}
                    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                      <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
                      <div className="space-y-4">
                        {notifications.length > 0 ? (
                          notifications.map((notification, index) => {
                            const config = getNotificationConfig(notification.type);
                            return (
                              <div key={notification._id || index} className="flex gap-3 items-start pb-4 border-b border-gray-100 last:border-0">
                                <div className={`p-2 rounded-full ${config.bg} flex-shrink-0 mt-0.5`}>
                                  {config.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 line-clamp-2">{config.title}</p>
                                  <p className="text-sm text-gray-600 line-clamp-1">{notification.message}</p>
                                  <p className="text-xs text-gray-500 mt-1">{getTimeAgo(notification.created_at || notification.createdAt || notification.time || new Date())}</p>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <p className="text-sm text-gray-500 text-center py-8">No recent activity</p>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate('/client-dashboard/notifications')}
                          className="w-full text-center py-3 text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-2 mt-2 cursor-pointer"
                        >
                          View all activity <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Deadlines Section */}
                  <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Upcoming Deadlines</h2>
                      <Calendar size={20} className="text-gray-400" />
                    </div>

                    {highRiskProjects.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No upcoming deadlines</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {highRiskProjects.slice(0, 2).map((project, index) => {
                          const rel = computeRelativeDeadline(project.schedule?.due_at, nowMs);
                          const colorClass = rel.isOverdue
                            ? 'bg-red-100 text-red-700'
                            : rel.daysDelta !== null && rel.daysDelta <= 7
                            ? 'bg-yellow-50 text-yellow-700'
                            : rel.daysDelta !== null
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-gray-100 text-gray-600';

                          return (
                            <div
                              key={project.id || index}
                              onClick={() => handleProject(project.id)}
                              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex-1 min-w-0 mr-4">
                                <h3 className="font-semibold text-gray-900 truncate">{project.project_title}</h3>
                                <p className="text-sm text-gray-500 truncate">
                                  {project.team_count ?? project.jobs?.length ?? 0}{' '}
                                  {(project.team_count ?? project.jobs?.length ?? 0) === 1 ? 'team' : 'teams'}
                                </p>
                              </div>
                              <div className={`text-right font-semibold px-3 py-1 rounded-lg whitespace-nowrap text-xs ${colorClass}`}>
                                {rel.label}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={viewAllProjects}
                      className="w-full text-center py-3 text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-2 mt-4 border-t pt-4 cursor-pointer"
                    >
                      View all deadlines <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Side Chat Assistant */}
      {isChatOpen && (
        <div className="hidden lg:flex lg:w-96 h-full bg-white border-l border-gray-200 flex-col pt-4">
          <div className="p-2 pt-10 border-b border-gray-200 flex-shrink-0">
            <div className="relative cursor-pointer">
              <div className={`absolute flex flex-col gap-2 border border-white rounded-xl transition-all duration-200 transform bg-white z-30 w-full
                ${isAssistantOpen ? 'opacity-100 translate-y-[50px] pointer-events-auto' : 'opacity-0 translate-y-0 pointer-events-none'}`}>
                {aiAssistanceList.map((assistant, index) => {
                  return <div key={index}
                    onClick={() => { setAssistantType(assistant); setisAiAssistantOpen(false); }}
                    className='hover:font-bold transition-all duration-200'
                  >{assistant.agentName}</div>
                })}
              </div>
              <div className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700"
                onClick={() => { setisAiAssistantOpen(prev => !prev); }}>
                <Bot size={16} className="text-blue-600" />
                <span>{assistantType.agentName}</span>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-hidden" onClick={() => setisAiAssistantOpen(false)}>
            {assistantType.agentType === ASSISTANT_ID && <AISidebarChat
              onClose={toggleChat}
              assistantName={assistantType.agentName}
              className="w-full h-full"
            />}
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      {!showFAB && !isChatOpen && (
        <div className="fixed bottom-12 right-12 z-40 pointer-events-none">
          <div className="relative w-6 h-6">
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-pulse opacity-50"></div>
            <div className="absolute inset-0 m-auto w-3 h-3 bg-blue-600 rounded-full"></div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        onMouseEnter={() => setShowFAB(true)}
        className={`fixed bottom-16 right-16 w-14 h-14 bg-blue-600 rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-all duration-300 z-50 ${showFAB && !isChatOpen
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        aria-label="Open chat"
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
                    <h3 className="font-semibold text-gray-900">Client Assistant</h3>
                    <p className="text-xs text-gray-500">
                      {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="text-gray-500 hover:text-gray-700 p-1">
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicDashboard;