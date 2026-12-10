import React, { useState, useEffect } from 'react';
import { Circle, CalendarClock } from 'lucide-react';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useProfile from '../../../hooks/useProfile';
import TableComponent from '../../../utils/table/TableComponent';
import { extractProjectsFromResponses } from '../../../utils/api/projectAdapters';
import {
  computeRelativeActivity,
  formatShortDate,
  useLiveServerClock,
} from '../../../utils/analytics/metrics';

const statusMap = {
  completed: '#22C55E',
  complete: '#22C55E',
  'in-progress': '#2255D7',
  'in progress': '#2255D7',
  'to-do': '#F59E0B',
  blocked: '#EF4444',
  submitted: '#A855F7',
  returned: '#F97316',
  active: '#8B5CF6',
  'on-track': '#2255D7',
};

const ActivityCard = ({ title, date, nowMs }) => (
  <div className="activity-card p-4 border gap-4 border-[#E5E7EB] my-4 flex items-center bg-white rounded-lg">
    <span className="bullet">
      <Circle fill="#000" size={12} />
    </span>
    <div className="info">
      <h1 className="activity-text font-semibold line-clamp-2 text-[14px]">{title}</h1>
      <p className="activity-time font-light text-[12px] text-gray-500">
        {computeRelativeActivity(date, nowMs ?? Date.now())}
      </p>
    </div>
  </div>
);

const ProjectCard = ({ name, owner, status }) => {
  const badgeColor = statusMap[status?.toLowerCase()] || '#6B7280';

  return (
    <div className="main-content p-4 border border-[#E5E7EB] my-4 flex justify-between items-center bg-white rounded-lg">
      <div className="info flex-1">
        <h1 className="project-name font-bold text-[1rem] text-slate-800">{name}</h1>
        {owner && <h1 className="project-owner font-light text-[.8rem] text-gray-500">{owner}</h1>}
      </div>

      <div
        className="status text-center flex items-center py-[5px] px-[16px] rounded-[100px] transition-colors duration-200"
        style={{ backgroundColor: badgeColor }}
      >
        <span className="text-[10px] text-white font-semibold uppercase tracking-wider">
          {status || 'Active'}
        </span>
      </div>
    </div>
  );
};

const DashboardView = () => {
  const [jobs, setJobs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  const { responseData: summaryResponse, isLoading } = useAxiosGetRequest('projects/summary_cards');
  const { responseData: notificationResponse } = useAxiosGetRequest('notifications');
  const { responseData: dashboardResponse } = useAxiosGetRequest('dashboard');

  const { profileData } = useProfile();
  const nowMs = useLiveServerClock(dashboardResponse?.dashboard_data?.server_now);

  useEffect(() => {
    const normalizedProjects = extractProjectsFromResponses(summaryResponse, dashboardResponse);
    setJobs(normalizedProjects);

    const dd = dashboardResponse?.dashboard_data;
    const dashboardTasks = Array.isArray(dd)
      ? dd[0]?.tasks || []
      : Array.isArray(dd?.tasks)
      ? dd.tasks
      : Array.isArray(dd?.assigned_tasks)
      ? dd.assigned_tasks
      : [];

    if (dashboardTasks.length > 0) {
      setTasks(dashboardTasks);
    } else {
      const fromProjects = normalizedProjects.flatMap((project) =>
        (project.tasks || []).map((task) => ({
          ...task,
          jobTitle: project.project_title || project.title,
          jobId: project.id,
        }))
      );
      setTasks(fromProjects);
    }
  }, [summaryResponse, dashboardResponse]);

  useEffect(() => {
    const list = Array.isArray(notificationResponse?.notifications)
      ? notificationResponse.notifications
      : [];
    setActivities(list);
  }, [notificationResponse]);

  const formatDate = (dateString) => formatShortDate(dateString, true) || 'Unavailable';

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  const tableHeaderColumn = [
    {
      columnLabel: 'Task',
      render: (row) => (
        <span className="text-sm font-medium text-gray-700">
          {row.title || row.task_title || 'Untitled Task'}
        </span>
      ),
      id: 1,
    },
    {
      columnLabel: 'Project',
      render: (row) => (
        <span className="text-sm font-medium text-gray-700">
          {row.jobTitle || row.project_title || '—'}
        </span>
      ),
      id: 2,
    },
    {
      columnLabel: 'Due Date',
      render: (row) => (
        <span className="text-sm font-medium text-gray-700">
          {formatDate(row.due_at || row.due_date)}
        </span>
      ),
      id: 3,
    },
    {
      columnLabel: 'Status',
      render: (row) => <span>{row.status || 'to-do'}</span>,
      id: 4,
    },
  ];

  return (
    <div className="w-full h-full bg-g p-6 third-font overflow-auto">
      <div className="w-full space-y-4">
        {/* Welcome Section */}
        <div className="bg-[#F3F4F6] rounded-lg border-[0.5px] border-[#E5E7EB] p-7">
          <h1 className="text-2xl font-semibold text-[#151B25]">Welcome back, {profileData?.firstname}</h1>
          <p className="text-[#374151] mt-1">Here&apos;s what&apos;s happening with your project today.</p>
        </div>

        {/* Tasks Assigned Table */}
        <div className="bg-white rounded-lg shadow-sm border border-[#F3F4F6]">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Task Assigned</h2>
          </div>
          <div className="overflow-x-auto">
            <TableComponent tableBodyList={tasks} tableHeadList={tableHeaderColumn} />
          </div>
        </div>

        {/* Bottom Grid: Project & Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-4 lg:gap-6">
          <div id="projectsCard" className="shadow border-[#E5E7EB] rounded-[10px] p-4 col-span-2">
            <div className="header flex justify-between items-center border-b border-[#E5E7EB] p-[16px]">
              <h1 className="font-semibold text-[22px]">
                Previous Jobs
              </h1>
              <span className="text-gray-500">
                <CalendarClock />
              </span>
            </div>
            <div className="main-content">
              {!jobs || jobs.length === 0 ? (
                <div className="px-6 py-12 text-center text-gray-500">No active or previous projects yet</div>
              ) : (
                jobs.map((job) => (
                  <ProjectCard
                    name={job.project_title || job.job_title || job.title}
                    owner={job.workspace_name || job.metrics || ''}
                    status={job.status}
                    key={job.id}
                  />
                ))
              )}
            </div>
          </div>

          <div id="activitiesCard" className="shadow border-[#E5E7EB] rounded-[10px] p-4 col-span-2 lg:col-span-1">
            <div className="header flex justify-between items-center border-b border-[#E5E7EB] p-[16px]">
              <h1 className="font-semibold text-[22px]">
                Recent Activity
              </h1>
            </div>
            <div className="main-content">
              {!activities || activities.length === 0 ? (
                <div className="px-6 py-12 text-center text-gray-500">No activities yet</div>
              ) : (
                activities.slice(0, 5).map((activity, idx) => (
                  <ActivityCard
                    key={activity.id || idx}
                    title={activity.message}
                    date={activity.timestamp || activity.created_at}
                    nowMs={nowMs}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;