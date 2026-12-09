import { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, MessageSquare, Users, CheckSquare, Clock, AlertCircle,
  ArrowLeft, File, Calendar, RefreshCw, Briefcase, Bell
} from 'lucide-react';

// --- ENSURE THESE PATHS ARE CORRECT IN YOUR PROJECT ---
import FileManager from './DocumentManager';
import TaskDashboard from './TaskManager';
import AnalyticsComponent from './Analytics';
import MessagesComponent from './MessagesLevel';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getEstimatedDate } from '../../store/slices/dateformatterSlice';
import useJobs from '../../hooks/useJobs';

// --- HELPER: Date Formatter (Absolute) ---
const formatDate = (dateString) => {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- HELPER: Relative Time (e.g., "2 hours ago") ---
const getTimeAgo = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

// --- HELPER: Calculate Due Date ---
const calculateDueDate = (startDateString, durationWeeks) => {
  if (!startDateString || !durationWeeks) return 'TBD';
  const date = new Date(startDateString);
  date.setDate(date.getDate() + (durationWeeks * 7));
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- 1. OVERVIEW TAB (Updated Layout & Columns) ---
const OverviewTab = ({ project, loading }) => {
  // const { jobs, loading } = useJobs()
  const [projectStatistics, setProjectStatistics] = useState({});
  const [teamMember, setTeamMember] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const {
    estimatedDate,
    completedCount,
    totalCount,
    budgets,
    progress,
    jobEstimatedDate,
    teams
  } = useSelector((state) => state.formatter);
  const dispatch = useDispatch();
  // const [serchQueryParams, setSearchQueryParama] = useSearchParams({
  //   chat_type: chatType,
  //   own_id: ownId,
  //   recipient_id: recipientId
  // });
  // const {responseData} = useAxiosGetRequest(`chat?${serchQueryParams.toString()}`);


  useEffect(() => {
    if (project) {
      const initdate = project.init_date;
      const duration = project?.duration;
      const projectStat = {
        estimatedDate: initdate,
        projectDuration: duration,
        analytics: project.analytics,
        budgets: project.budget
      }

      const statistics = {
        estimatedDate,
        completedCount,
        totalCount,
        budgets,
        progress,
        initDate: project.init_date
      }
      setTeamMember(project.employed_worker_info)
      setProjectStatistics(statistics);

      dispatch(getEstimatedDate(projectStat));

      let unredMessageCount = 0;
      // responseData?.message_history?.forEach((message => {
      //   if(!message.is_read){
      //     unredMessageCount ++;
      //   }
      //   return;
      // }))
      setUnreadMessages(unredMessageCount);
    }
  }, [project])

  const getJobStat = useCallback((job) => {
    let timer;
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      dispatch(getEstimatedDate({ jobEstimatedDate: job.init_date, jobDuration: job.duration }));
    }, 1000);
    return () => clearTimeout(timer)
  }, [jobEstimatedDate])

  // Safe Access to Job Data
  const data = project;
  const tasks = data?.tasks;




  // --- NOTIFICATIONS STATE ---
  const [activities, setActivities] = useState([]);

  // --- FETCH ACTIVITY LOG ---
  // useEffect(() => {
  //   const fetchNotifications = async () => {
  //     try {
  //       const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
  //       const apiUrl = import.meta.env.VITE_API_URL;

  //       const response = await axios.get(`${apiUrl}/api/notifications`, {
  //         headers: { 'Authorization': `Bearer ${token}` }
  //       });

  //       if (response.data && Array.isArray(response.data.notifications)) {
  //         const mappedActivities = response.data.notifications.slice(0, 5).map(notif => ({
  //           id: notif.id,
  //           type: notif.type || 'info', 
  //           name: notif.sender_name || 'System',
  //           action: notif.title || 'Update',
  //           details: notif.message,
  //           time: notif.created_at 
  //         }));
  //         setActivities(mappedActivities);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching activity log:", error);
  //     } finally {
  //       setLoadingActivities(false);
  //     }
  //   };

  //   fetchNotifications();
  // }, [data.id]);

  // Mock Documents
  const documents = [
    { name: 'Campaign_Brief.pdf', updated: '2025-11-23', by: 'Project Manager' },
    { name: 'Brand_Assets.zip', updated: '2025-11-24', by: 'Client' },
    { name: 'Contract_Agreement.docx', updated: '2025-11-20', by: 'System' },
  ];

  const getStatusColor = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'completed' || s === 'done') return 'bg-green-100 text-green-800';
    if (s === 'in progress' || s === 'active' || s === 'ongoing') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getActivityIcon = (type) => {
    const t = (type || '').toLowerCase();
    if (t.includes('task')) return <span className='bg-blue-100 rounded-full p-2'><CheckSquare size={16} className="text-blue-600" /></span>;
    if (t.includes('document')) return <span className='bg-green-100 rounded-full p-2'><File size={16} className="text-green-600" /></span>;
    return <span className='bg-gray-100 rounded-full p-2'><Bell size={16} className="text-gray-600" /></span>;
  };

  if (loading) return <div className="p-12 text-center text-gray-500">Refreshing project details...</div>;

  return (
    <div className="p-6 overflow-y-auto max-h-[calc(100vh-180px)]">
      {/* 1. Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {/* ... (Keep your existing cards code here) ... */}
        {/* Card 1: Timeline */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-gray-500 text-sm font-medium">Timeline</h3>
            <div className={`text-xs font-normal px-2 py-1 rounded-full ${getStatusColor(data?.status)} capitalize`}>
              {data?.status}
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[0.85em] font-medium text-[#151B25]">Start Date:</p>
              <p className="text-[0.85em] font-medium text-gray-500">{formatDate(projectStatistics?.initDate)}</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[0.85em] font-medium text-[#151B25]">Due Date:</p>
              <p className="text-[0.85em] font-medium text-gray-500">{projectStatistics?.estimatedDate}</p>
            </div>
          </div>
        </div>

        {/* Card 2: Tasks Progress */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className='flex flex-row justify-between items-center mb-4'>
            <h3 className="text-gray-600 text-sm font-medium">Tasks</h3>
            <span className="bg-blue-50 text-blue-600 text-xs font-normal px-2 py-1 rounded-full">
              {projectStatistics?.completedCount}/{projectStatistics?.totalCount} Done
            </span>
          </div>
          <p className="text-3xl font-bold text-[#151B25] mb-1">{Math.floor(project?.analytics['duration_progress_percent'])}%</p>
          <p className="text-xs text-gray-500 mb-4">Completion Rate</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.floor(project?.analytics['duration_progress_percent'])}%` }}></div>
          </div>
        </div>

        {/* Card 3: Team */}
        <div className="bg-white flex flex-col justify-between rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className='flex flex-row justify-between items-center'>
            <h3 className="text-gray-600 text-sm font-medium">Team</h3>
            <span className="bg-green-50 text-green-700 text-xs px-2 py-1 font-normal rounded-full">Active</span>
          </div>
          <div className='flex flex-row justify-between items-center mt-4'>
            <div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{teamMember?.length}</p>
              <p className="text-xs text-gray-500">Members</p>
            </div>
            <div className="flex -space-x-2">
              {teamMember?.slice(0, 3).map((member) => (
                <div key={member.id} className="w-8 h-8 bg-blue-100 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-blue-700">
                  {member.firstname?.[0]}{member.lastname?.[0]}
                </div>
              ))}
              {teamMember?.length > 3 && (
                <div className="w-8 h-8 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                  +{teamMember?.length - 3}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Messages */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className='flex flex-row justify-between items-center mb-4'>
            <h3 className="text-gray-600 text-sm font-medium">Messages</h3>
            <span className="bg-[#DBEAFE] text-[#2255d7] text-xs px-2 py-1 font-normal rounded-full">Group Chat</span>
          </div>
          <div className='flex flex-row justify-between items-center mt-2'>
            <div className='flex flex-col gap-1'>
              <p className="text-3xl font-bold text-gray-900">{unreadMessages}</p>
              <p className="text-xs text-gray-500">New Messages</p>
            </div>
            <span className='h-10 w-10 flex rounded-full justify-center items-center bg-[#DBEAFE]'>
              <MessageSquare size={20} className="text-[#2255D7]" />
            </span>
          </div>
        </div>
      </div>

      {/* 2. Middle Section: Tasks Table & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

        {/* Assigned Tasks Table */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Assigned Tasks</h3>
            {/* <button className="text-blue-600 hover:text-blue-700 text-sm font-medium"> */}
            <a
              href={`/freelancer-dashboard/jobs/${project?.id}?tab=tasks`}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              View All
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Task</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Clients</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {!project ? (
                  < tr >
                    <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : project.tasks.length > 0 ? (
                  <>
                    {project.tasks.slice(0, 4).map((task, idx) => {
                      return (
                        <tr key={idx}>
                          <td className="px-6 py-4">
                            <p className="text-sm font-medium text-gray-900 line-clamp-1" title={task.title}>{task.title}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {task.employed_worker_info?.[0]?.firstname || "Client Name"}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(Date.now() + (task.completion_time) * 24 * 60 * 60 * 1000).toDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(task.status)}`}>
                              {task.status || 'Pending'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}

                    {project.tasks.length > 4 && (
                      <tr>
                        <td colSpan="4" className="px-6 py-3 text-center bg-gray-50">
                          <a
                            href={`/freelancer-dashboard/jobs/${project.id}?tab=tasks`}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            See more tasks ({project.tasks.length - 4} remaining)
                          </a>
                        </td>
                      </tr>
                    )}
                  </>
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">
                      No tasks assigned yet.
                    </td>
                  </tr>
                )}


              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Log (Real Data) */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">Activity Log</h3>
          </div>
          <div className="max-h-96 overflow-y-auto p-6">
            {loading ? (
              <div className="text-center py-4 text-gray-400 text-xs">Loading activity...</div>
            ) : activities.length > 0 ? (
              activities.map((item, idx) => (
                <div key={item.id || idx} className="flex gap-4 relative mb-6 last:mb-0">
                  <div className="flex-shrink-0 relative z-10">
                    {getActivityIcon(item.type)}
                    {idx !== activities.length - 1 && (
                      <div className="absolute left-1/2 -translate-x-1/2 w-0.5 bg-gray-200" style={{ top: '36px', bottom: '-24px' }}></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm">
                          <span className="font-medium text-gray-900">{item.name}</span>
                          <span className="text-gray-500 ml-1">{item.action}</span>
                        </p>
                        <p className="text-sm font-medium text-gray-900 mt-1 line-clamp-2">{item.details}</p>
                        <p className="text-xs text-gray-400 mt-1">{getTimeAgo(item.time)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-400 text-xs">No recent activity.</div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Section: Agent Activity & Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Agent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900">Agent Activity</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          <div className="text-gray-600 text-sm py-8 text-center flex flex-col items-center justify-center h-32 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <Briefcase className="w-8 h-8 text-gray-400 mb-2" />
            <p>Job assistant is tracking updates...</p>
            <p className="text-xs text-gray-400 mt-1">AI Agent {data?.agent_stack?.[0]?.split('_')?.[2] || 'Active'}</p>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-gray-900">Recent Documents</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          <div className="space-y-3">
            {documents.map((doc, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition cursor-pointer flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <File className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{doc.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Updated {doc.updated} by {doc.by}</p>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-300 transform rotate-180 group-hover:text-gray-600 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div >
  );
};

// --- WRAPPERS FOR OTHER TABS ---
const TasksTab = ({ project }) => {
  // Determine the correct data source
  const rawData = project;
  const tasks = rawData?.tasks || [];

  // Get Job Title and Start Date
  const jobTitle = rawData?.job_title || project?.title || "Unknown Job";
  const startDate = rawData?.init_date;

  return (
    <div className="p-6 h-full">
      <TaskDashboard
        tasks={tasks}
        jobTitle={jobTitle}
        startDate={startDate}
      />
    </div>
  );
};

const MessagesTab = ({ project }) => (
  <div className="p-6 h-full">
    <MessagesComponent job={project} />
  </div>
);

const AnalyticsTab = ({ project, onViewDetails }) => (
  <div className="p-6 h-full">
    <AnalyticsComponent project={project} onViewDetails={onViewDetails} />
  </div>
);

const DocumentsTab = ({ project }) => (
  <div className="p-6 h-full">
    <FileManager projectId={project?.id} />
  </div>
);

// --- MAIN COMPONENT ---
export default function FullJobsDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const dispatch = useDispatch();
  const { budgets } = useSelector((state) => state.formatter)

  const [searchParams, setSearchParams] = useSearchParams()
  useEffect(() => {
    let tab = searchParams.get("tab");
    let allowed = ['overview', 'tasks', 'messages', "analytics", "documents"]
    if (tab && allowed.includes(tab.toLowerCase())) setActiveTab(searchParams.get("tab"))
  }, [])

  const navigate = useNavigate();
  const { id: routeId } = useParams();
  const id = routeId || sessionStorage.getItem('JOB_ID');
  const { responseData, isLoading } = useAxiosGetRequest(`jobs/${id}`);
  const goBack = () => {
    navigate('/freelancer-dashboard/jobs')
  }

  useEffect(() => {
    dispatch(getEstimatedDate({ budgets: responseData?.job?.budget }))
  }, [responseData?.job])

  // const data = projects.rawJob || projects;
  // const todoCount =  responseData?.project.tasks?.filter(t => t.status === 'to-do').length;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    // { id: 'tasks', label: 'Tasks', badge: todoCount },
    { id: 'tasks', label: 'Tasks' },
    { id: 'messages', label: 'Messages' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'documents', label: 'Documents' }
  ];

  return (
    <div className="min-h-screen third-font bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => goBack()}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              title="Back to Jobs List"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>

            <div className='flex flex-col'>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-gray-900">
                  {responseData?.job.job_title}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase ${(responseData?.job.status === 'completed') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                  {responseData?.job.status}
                </span>
              </div>
              <p className='text-sm text-gray-500 flex items-center gap-2 mt-1'>
                Project ID: #{responseData?.job.id}
              </p>
            </div>
          </div>

          <div>
            <button className="p-6 bg-[#2255D7] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
              Custom Offer: ${budgets}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-t border-gray-200 px-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSearchParams({ tab: tab.id })
                setActiveTab(tab.id)
              }}
              className={`px-6 py-4 font-medium text-sm transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-xs font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'overview' && <OverviewTab project={responseData?.job} loading={isLoading} />}
        {activeTab === 'tasks' && <TasksTab project={responseData?.job} />}
        {activeTab === 'messages' && <MessagesTab project={responseData?.job} />}
        {activeTab === 'analytics' && (
          <AnalyticsTab
            project={responseData?.job}
            onViewDetails={() => {
              setSearchParams({ tab: 'overview' });
              setActiveTab('overview');
            }}
          />
        )}
        {activeTab === 'documents' && <DocumentsTab project={responseData?.job} />}
      </div>
    </div>
  );
}