import { useState, useEffect, useMemo } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

import TeamManagementDashboard from './TeamManagement';
import TaskManagementComponent from './TaskManagement';
import AnalyticsComponent from './Analytics';
import FileManager from './DocumentsManagement';
import ProjectSettings from './Settings';
import MessagesComponent from './MessagesComponent';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { useNavigate, useParams } from 'react-router-dom';
import {
  extractProjectItems,
  extractProjectOverview,
  extractProjectsFromResponses,
  extractProjectTeams,
} from '../../../utils/api/projectAdapters';
import {
  computeObjectiveTimeBar,
  computeRelativeActivity,
  computeTaskCompletion,
  deduplicateMembers,
  formatCurrency,
  formatPercent,
  formatShortDate,
  getHealthMeta,
  isFiniteNumber,
  resolveSchedule,
  useLiveServerClock,
} from '../../../utils/analytics/metrics';

const FullProjectDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [messagesUnread, setMessagesUnread] = useState(0);
  const { id: routeId } = useParams();
  const id = routeId || sessionStorage.getItem('PROJECT_ID');
  const { responseData, errorMessage, isLoading, refetch } = useAxiosGetRequest(
    id ? `projects/${id}/overview` : null
  );
  const { responseData: summaryCardsResponse } = useAxiosGetRequest(
    id ? 'projects/summary_cards' : null
  );
  const { responseData: teamsResponse } = useAxiosGetRequest(
    id ? `projects/${id}/teams` : null
  );
  const { responseData: itemsResponse } = useAxiosGetRequest(
    id ? `projects/${id}/items` : null
  );
  const navigate = useNavigate();

  const chatQuery = id ? `chat?scope=project&project_id=${encodeURIComponent(id)}` : null;
  const { responseData: chatListResponse } = useAxiosGetRequest(chatQuery);

  const projectData = useMemo(() => {
    const overviewNormalized = responseData
      ? extractProjectOverview(responseData, id)
      : null;

    const summaryCard = id
      ? extractProjectsFromResponses(summaryCardsResponse, null).find(
          (p) => String(p?.id ?? p?.project_id) === String(id)
        ) || null
      : null;

    const extractedTeams = teamsResponse ? extractProjectTeams(teamsResponse) : null;
    const extractedItems = itemsResponse ? extractProjectItems(itemsResponse) : null;

    if (!overviewNormalized && !summaryCard && !extractedTeams && !extractedItems) {
      return null;
    }

    const base = overviewNormalized || summaryCard || { id, project_id: id, analytics: {} };
    const resolvedTitle =
      base.project_title && base.project_title !== 'Untitled Project'
        ? base.project_title
        : summaryCard?.project_title && summaryCard.project_title !== 'Untitled Project'
        ? summaryCard.project_title
        : base.project_title || 'Untitled Project';

    const resolvedTeams =
      Array.isArray(base.teams) && base.teams.length > 0
        ? base.teams
        : extractedTeams?.teams?.length > 0
        ? extractedTeams.teams
        : summaryCard?.teams || [];

    const resolvedMembers =
      Array.isArray(base.members) && base.members.length > 0
        ? base.members
        : extractedTeams?.members?.length > 0
        ? extractedTeams.members
        : summaryCard?.members || [];

    const resolvedRecentTasks =
      Array.isArray(base.recent_tasks) && base.recent_tasks.length > 0
        ? base.recent_tasks
        : extractedItems?.items || [];

    const resolvedTasks =
      Array.isArray(base.tasks) && base.tasks.length > 0
        ? base.tasks
        : extractedItems?.tasks || [];

    const baseSchedule = base.schedule || {};
    const cardSchedule = summaryCard?.schedule || {};
    const resolvedSchedule = {
      ...cardSchedule,
      ...baseSchedule,
      start_at: baseSchedule.start_at ?? cardSchedule.start_at ?? null,
      due_at: baseSchedule.due_at ?? cardSchedule.due_at ?? null,
      completed_at: baseSchedule.completed_at ?? cardSchedule.completed_at ?? null,
      is_completed: baseSchedule.is_completed ?? cardSchedule.is_completed ?? false,
      server_now: baseSchedule.server_now ?? cardSchedule.server_now ?? null,
    };

    const mergedAnalytics = {
      ...(summaryCard?.analytics || {}),
      ...(base.analytics || {}),
      ...(!base.analytics?.task_status_counts && extractedItems?.summaryCounts
        ? { task_status_counts: extractedItems.summaryCounts }
        : {}),
      ...(base.analytics?.total_tasks === undefined && extractedItems?.total > 0
        ? { total_tasks: extractedItems.total }
        : {}),
    };

    return {
      ...summaryCard,
      ...base,
      id: base.id ?? summaryCard?.id ?? id,
      project_id: base.project_id ?? summaryCard?.project_id ?? id,
      team_id: base.team_id ?? extractedTeams?.teamId ?? summaryCard?.team_id ?? null,
      project_title: resolvedTitle,
      title: resolvedTitle,
      budget: base.budget ?? summaryCard?.budget ?? null,
      status: base.status || summaryCard?.status || '',
      schedule: resolvedSchedule,
      teams: resolvedTeams,
      jobs: resolvedTeams,
      members: resolvedMembers,
      tasks: resolvedTasks,
      recent_tasks: resolvedRecentTasks,
      analytics: mergedAnalytics,
      member_count:
        base.member_count ??
        (extractedTeams?.members?.length > 0 ? extractedTeams.members.length : null) ??
        summaryCard?.member_count ??
        null,
      position:
        base.position ??
        extractedTeams?.position ??
        extractedItems?.position ??
        summaryCard?.position ??
        null,
    };
  }, [responseData, summaryCardsResponse, teamsResponse, itemsResponse, id]);

  const projectSchedule = useMemo(() => resolveSchedule(projectData), [projectData]);
  const nowMs = useLiveServerClock(
    projectSchedule?.server_now || projectData?.analytics?.computed_at
  );
  const projectTimeBar = useMemo(
    () => computeObjectiveTimeBar(projectSchedule, nowMs),
    [projectSchedule, nowMs]
  );
  const taskCompletion = useMemo(
    () => computeTaskCompletion(projectData?.analytics, projectData?.tasks),
    [projectData?.analytics, projectData?.tasks]
  );
  const teamMember = useMemo(
    () =>
      deduplicateMembers([
        ...(Array.isArray(projectData?.members) ? projectData.members : []),
        ...(Array.isArray(projectData?.teams)
          ? projectData.teams
          : Array.isArray(projectData?.jobs)
          ? projectData.jobs
          : []),
      ]),
    [projectData?.members, projectData?.teams, projectData?.jobs]
  );
  const distinctMemberCount = isFiniteNumber(projectData?.analytics?.team_size)
    ? projectData.analytics.team_size
    : isFiniteNumber(projectData?.member_count)
    ? projectData.member_count
    : teamMember.length;

  useEffect(() => {
    if (isFiniteNumber(projectData?.unread_messages)) {
      setMessagesUnread(projectData.unread_messages);
      return;
    }
    const conversations = Array.isArray(chatListResponse?.conversations)
      ? chatListResponse.conversations
      : [];
    const unreadTotal = conversations.reduce(
      (sum, conv) => sum + (Number(conv?.unread_count ?? conv?.unread ?? 0) || 0),
      0
    );
    setMessagesUnread(unreadTotal);
  }, [chatListResponse, projectData?.unread_messages]);

  const goBack = () => navigate(-1);

  if (isLoading && !projectData) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading project data...</p>
        </div>
      </div>
    );
  }

  if (!projectData && errorMessage?.message) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50 p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8 max-w-md w-full text-center">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Unable to load project overview
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            {errorMessage?.response?.data?.error_message ||
              errorMessage?.message ||
              'Failed to load project data from the backend.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={goBack}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 cursor-pointer"
            >
              Go Back
            </button>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#2255D7] text-white rounded-lg text-sm font-medium hover:bg-blue-700 cursor-pointer"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const recentTaskRows = (() => {
    const tasksList = Array.isArray(projectData?.recent_tasks) && projectData.recent_tasks.length > 0
      ? projectData.recent_tasks
      : Array.isArray(projectData?.tasks) && projectData.tasks.length > 0
      ? projectData.tasks
      : [];
    if (tasksList.length > 0) {
      return tasksList.slice(0, 5).map((task, idx) => ({
        id: task?.id ?? idx,
        title: task?.title || task?.item_title || task?.entry_title || task?.task_title || task?.task || 'Untitled Task',
        assignee:
          task?.assignee_name ||
          task?.assignee_full_name ||
          task?.assignee ||
          task?.submitter?.name ||
          task?.worker?.full_name ||
          task?.worker?.name ||
          (task?.worker?.firstname
            ? `${task.worker.firstname} ${task.worker.lastname || ''}`.trim()
            : task?.assigned_to?.full_name ||
              (task?.assigned_to?.firstname
                ? `${task.assigned_to.firstname} ${task.assigned_to.lastname || ''}`.trim()
                : 'Unassigned')),
        dueAt: resolveSchedule(task)?.due_at || task?.due_at || task?.due_date || task?.reviewed_at || task?.submission_time || null,
        status: task?.status || 'to-do',
      }));
    }
    return (projectData?.jobs || [])
      .filter((job) => job?.status === 'active' || job?.status === 'ongoing')
      .slice(0, 3)
      .map((job, idx) => ({
        id: job?.id ?? idx,
        title: job?.job_title || job?.team_name || job?.title || 'Team Track',
        assignee: job?.employed_worker_info?.[0]?.firstname || job?.workers?.[0]?.full_name || 'Unassigned',
        dueAt: resolveSchedule(job)?.due_at || null,
        status: job?.status || 'active',
      }));
  })();

  const recentActivityRows = (() => {
    const feed = Array.isArray(projectData?.activity_feed) ? projectData.activity_feed : [];
    if (feed.length > 0) {
      return feed.slice(0, 4).map((item, idx) => ({
        id: item?.id ?? idx,
        actor: item?.actor_name || item?.actor || item?.user_name || (item?.anc?.event ? item.anc.event.replace(/_/g, ' ') : 'Project update'),
        action: item?.action || (item?.anc?.event ? '' : item?.type || 'updated'),
        title: item?.message || item?.title || item?.summary || '',
        timestamp: item?.timestamp || item?.created_at || item?.updated_at || null,
        isCompleted: String(item?.status || item?.action || item?.anc?.event || '').toLowerCase().includes('complet'),
      }));
    }
    return (projectData?.jobs || [])
      .filter((job) => job?.status === 'active' || job?.status === 'completed')
      .slice(0, 3)
      .map((job, idx) => {
        const worker = job?.employed_worker_info?.[0] || job?.potential_hire_info?.[0];
        return {
          id: job?.id ?? idx,
          actor: worker?.firstname || 'Team member',
          action: job?.status === 'completed' ? 'completed task' : 'updated task',
          title: job?.title || job?.job_title || job?.team_name || '',
          timestamp: job?.last_activity_at || job?.updated_at || job?.init_date || null,
          isCompleted: job?.status === 'completed',
        };
      });
  })();

  const OverviewTab = () => (
    <div className="space-y-6  third-font">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-start justify-between mb-4">
            
              <p className="text-sm font-medium text-gray-500 mb-1">Project Duration</p>
              <span className="inline-block px-3 py-1 bg-[#F3E8FF] text-[#9333EA] text-xs font-medium rounded-full">
                In Progress
              </span>
            
          </div>
          <div className="space-y-3 mt-4">
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium text-gray-700">Start Date:</p>
              <p className="text-sm text-gray-900">
                {formatShortDate(projectSchedule?.start_at, true) || 'Unavailable'}
              </p>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium text-gray-700">Due Date:</p>
              <p className="text-sm text-gray-900">
                {formatShortDate(projectSchedule?.due_at, true) || 'Unavailable'}
              </p>
            </div>
            <div className="pt-1">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Time Used</span>
                <span className={`font-semibold ${projectTimeBar.isOverrun ? 'text-red-600' : 'text-gray-700'}`}>
                  {formatPercent(projectTimeBar.percent)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`${projectTimeBar.isOverrun ? 'bg-red-500' : 'bg-blue-600'} h-1.5 rounded-full transition-all duration-500`}
                  style={{ width: `${projectTimeBar.trackWidth}%` }}
                />
              </div>
            </div>
          </div>  
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Tasks</p>
            <span className="inline-block px-3 py-1 bg-[#DBEAFE] text-[#2255D7] text-xs font-medium rounded-full">
              {formatPercent(taskCompletion.percent)}
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-4">{taskCompletion.completed}/{taskCompletion.total}</p>
          <p className="text-sm text-gray-500 mt-2">Tasks Completed</p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4 overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{
                width: isFiniteNumber(taskCompletion.percent)
                  ? `${Math.min(Math.max(taskCompletion.percent, 0), 100)}%`
                  : '0%',
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Team</p>
            <span className="inline-block px-3 py-1 bg-[#DCFCE7] text-[#166534] text-xs font-medium rounded-full">
              Active
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-4">{distinctMemberCount}</p>
          <div className='flex justify-between items-center'>
            
            <p className="text-sm text-gray-500 mt-2">Team Members</p>
            <div className="flex -space-x-2 mt-4">
              {teamMember?.slice(0, 3).map((member, index) => (
                <div
                  key={index}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-medium text-xs border-2 border-white"
                >
                {(member.firstname?.[0] || member.full_name?.[0] || member.name?.[0] || member.email?.[0] || '?').toUpperCase()}
               </div>
            ))}
          </div>
          
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Messages</p>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              Unread
            </span>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-4">{messagesUnread}</p>
          <p className="text-sm text-gray-500 mt-2">New Messages</p>
          <MessageSquare size={24} className="text-blue-500 mt-4" />
        </div>
      </div>
      

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
            {recentTaskRows.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                View All
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Task</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Assignee</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Due Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTaskRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-sm text-gray-500">
                      No recent tasks found
                    </td>
                  </tr>
                ) : (
                  recentTaskRows.map((row) => {
                    const statusNorm = String(row.status || '').toLowerCase();
                    const isDone = statusNorm === 'completed' || statusNorm === 'achieved';
                    return (
                      <tr key={row.id} className="border-b border-gray-100 last:border-b-0">
                        <td className="py-4 px-4">
                          <p className="text-sm font-medium text-gray-900">{row.title}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-gray-600">{row.assignee}</p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-gray-600">
                            {formatShortDate(row.dueAt, true) || 'Unavailable'}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-block px-3 py-1 text-xs font-medium rounded-full ${
                              isDone
                                ? 'bg-green-100 text-green-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {isDone ? 'Completed' : row.status || 'In Progress'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 style={{ marginBottom: '23px' }} className="text-lg font-semibold text-gray-900">Activity Feed</h3>
          <div className="space-y-6 mt-2">
            {recentActivityRows.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
            ) : (
              recentActivityRows.map((item) => {
                const timeAgo = computeRelativeActivity(item.timestamp, nowMs);
                return (
                  <div key={item.id} className="flex items-start gap-3 mt-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        item.isCompleted ? 'bg-blue-500' : 'bg-green-500'
                      }`}
                    >
                      {item.isCompleted ? (
                        <CheckCircle size={20} className="text-white" />
                      ) : (
                        <FileText size={20} className="text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{item.actor}</span>{' '}
                        <span className="text-gray-500">{item.action}</span>
                      </p>
                      {item.title && (
                        <p className="text-sm font-medium text-gray-900 mt-1">{item.title}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">{timeAgo}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full bg-[#F9FAFB] overflow-y-auto third-font">
      <div className="w-full px-8 py-6">
       <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
            <button
              onClick={ ()=> goBack()}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className='text-[#6B7280]' size={20} />
            </button>
          <div className="flex items-center gap-2 mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{projectData?.project_title || 'Untitled Project'}</h1>
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 text-sm font-medium rounded-full">
                <Clock size={16} />
                <small>
                  {(() => {
                    const meta = getHealthMeta(
                      projectData?.analytics?.health_state || projectData?.status
                    );
                    if (meta.key !== 'unavailable') return meta.label;
                    return projectData?.status || 'In Progress';
                  })()}
                </small>
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end mb-6">
        <button className="p-6 bg-[#2255D7] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
          Allocated Budget: {formatCurrency(projectData?.budget)}
        </button>
        </div>
        </div>
       {/* Move the Custom Offer button to where it should be in your layout */}
        <div className="bg-transparent  mb-8">
          <div className="flex items-center gap-1 px-6 py-2 overflow-x-auto border-b-2 border-[#E5E7EB]">
            {[
              { id: 'overview', label: 'Overview'},
              { id: 'team', label: 'Team'},
              { id: 'tasks', label: 'Tasks' },
              { id: 'messages', label: 'Messages'},
              { id: 'analytics', label: 'Analytics' },
              { id: 'documents', label: 'Documents' },
              { id: 'settings', label: 'Settings' }
            ].map((tab) => {
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 font-medium text-sm whitespace-nowrap transition-colors relative ${
                    activeTab === tab.id
                      ? 'text-[#2255D7]'
                      : 'text-[#6B7280] hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                  {tab.badge && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                  {activeTab === tab.id && (
                    <div className="absolute -bottom-2 left-0 right-0 h-0.75 bg-[#2255D7]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'tasks' && <TaskManagementComponent project={projectData} />}
          {activeTab === 'team' && <TeamManagementDashboard project={projectData} />}
          {activeTab === 'messages' && <MessagesComponent project={projectData} />}
          {activeTab === 'analytics' && (
            <AnalyticsComponent
              project={projectData}
              onViewDetails={() => setActiveTab('overview')}
            />
          )}
          {activeTab === 'documents' && <FileManager project={projectData} />}
          {activeTab === 'settings' && <ProjectSettings project={projectData} />}
        </div>
      </div>
    </div>
  );
};

export default FullProjectDashboard;