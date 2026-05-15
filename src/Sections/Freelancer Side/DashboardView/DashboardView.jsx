import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, ArrowRight, MessageSquare, CheckCircle, Dot, Circle, Calendar1, CalendarClock } from 'lucide-react';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useProfile from '../../../hooks/useProfile';
import { useNavigate } from 'react-router-dom';
import { axiosPrivateInstance } from '../../../Components/axios/axios';


const statusMap = {
  "complete": "#22C55E",    // Green
  "in progress": "#2255D7", // Blue
  "to-do": "#F59E0B",      // Amber
  "active": "#8B5CF6",     // Purple 
};


const getTimeAgo = (dateString) => {
  if (!dateString) return '---';

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;


  if (diffMs < 60000) return 'Just now';  //"just now" (less than 1 minute)

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 31) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }

  // Monthly logic: compare year and month to account for 28, 30, and 31-day months
  let months = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());

  // Adjust if the current day of the month hasn't reached the input day yet
  if (now.getDate() < date.getDate()) {
    months--;
  }

  if (months < 12) {
    return months <= 1 ? "1 month ago" : `${months} months ago`;
  }

  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? 's' : ''} ago`;
};



const ActivityCard = ({ title, age, type, date }) => {
  return <div className="activity-card p-4 border gap-4 border-[#E5E7EB] my-4 flex items-center bg-white rounded-lg">
    <span className="bullet">
      <Circle fill='#000' size={12} />
    </span>
    <div className="info">
      <h1 className="activity-text font-semibold  text-[14px]">{title}</h1>
      <p className="activity-time font-light text-[12px] text-gray-500">{getTimeAgo(date)}</p>
    </div>
  </div>
}


const ProjectCard = ({ name, owner, status }) => {
  // const statusMap = {
  //   "complete": "#22C55E",    // Green
  //   "in progress": "#2255D7", // Blue
  //   "to-do": "#F59E0B",      // Amber
  //   "active": "#8B5CF6",     // Purple 
  // };


  const badgeColor = statusMap[status?.toLowerCase()] || "#6B7280"; // Gray fallback

  return (
    <div className="main-content p-4 border border-[#E5E7EB] my-4 flex justify-between items-center bg-white rounded-lg">
      <div className="info flex-1">
        <h1 className="project-name font-bold text-[1rem] text-slate-800">{name}</h1>
        <h1 className="project-owner font-light text-[.8rem] text-gray-500">{owner}</h1>
      </div>

      <div
        className="status text-center flex items-center py-[5px] px-[16px] rounded-[100px] transition-colors duration-200"
        style={{ backgroundColor: badgeColor }}
      >
        <span className="text-[10px] text-white font-semibold uppercase tracking-wider">
          {status}
        </span>
      </div>
    </div>
  );
};


const DashboardView = () => {
  const [jobs, setJobs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const { responseData: jobResponse, isLoading } = useAxiosGetRequest('jobs');
  const { profileData } = useProfile();

  useEffect(() => {
    setJobs(jobResponse?.jobs);
    const allTasks = jobResponse?.jobs?.flatMap(job =>
      (job.tasks || []).map(task => ({
        ...task,
        jobTitle: job.job_title,
        jobId: job.id
      }))
    );
    const recentActivities = allTasks;
    setActivities(recentActivities);
    setTasks(allTasks);

    console.log(recentActivities)

  }, [jobResponse?.jobs]);

  const { responseData: dashboardResponse, errorMessage } = useAxiosGetRequest("dashboard")
  const [dashboardData, setDashboardData] = useState([])


  useEffect(() => {
    if (dashboardResponse) {
      setDashboardData(dashboardResponse.dashboard_data)
      setTasks(dashboardData[0]?.tasks)
      // console.log(dashboardResponse)
    }
  }, [dashboardResponse])



  const getStatusColor = (status) => {
    const statusMap = {
      'in_progress': 'bg-red-100 text-red-800',
      'to-do': 'bg-blue-100 text-blue-800',
      'complete': 'bg-green-100 text-green-800',
      'active': 'bg-blue-100 text-blue-800',
    };
    return statusMap[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };



  const sampleProjects = [
    {
      id: 1,
      name: "Q3 Brand Refresh",
      owner: "Alex Rivera",
      status: "complete"
    },
    {
      id: 2,
      name: "Mobile App Beta Test",
      owner: "Sarah Chen",
      status: "in progress"
    },
    {
      id: 3,
      name: "API Documentation Review",
      owner: "Jordan Smyth",
      status: "to-do"
    },
    {
      id: 4,
      name: "E-commerce Opertions ",
      owner: "Fashion Boutiques inc.",
      status: "complete"
    },
  ];

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };



  const calculateProgress = (job) => {
    if (!job.tasks || job.tasks.length === 0) return 0;
    const completed = job.tasks.filter(t => t.status === 'complete').length;
    return Math.round((completed / job.tasks.length) * 100);
  };

  const calculateDueDate = (initDate, duration) => {
    if (!initDate || !duration) return 'N/A';
    const initialDate = new Date(initDate);
    initialDate.setDate(initialDate.getDate() + duration);
    return initialDate.toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const allProjects = () => {
    navigate('jobs')
  }


  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-g p-6 third-font overflow-auto">
      <div className="w-full space-y-4">
        {/* Welcome Section */}
        <div className="bg-[#F3F4F6] rounded-lg border-[0.5px] border-[#E5E7EB] p-7">
          <h1 className="text-2xl font-semibold text-[#151B25]">Welcome back, {profileData?.firstname}</h1>
          <p className="text-[#374151] mt-1">Here's what's happening with your project today.</p>
        </div>

        {/* Tasks Assigned Table */}
        <div className="bg-white rounded-lg shadow-sm border border-[#F3F4F6]">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Task Assigned</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F3F4F6]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] tracking-wider">Task</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280]  tracking-wider">Job</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280]  tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280]  tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {error ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-red-500">
                      Error: {error}
                    </td>
                  </tr>
                ) : tasks?.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No tasks assigned yet.
                    </td>
                  </tr>
                ) : (
                  tasks?.slice(0, 4).map((task, index) => (
                    <tr key={task.id || index} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{task.title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">{task.jobTitle}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">{formatDate(task.due_date)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-3 py-1 text-xs font-medium w-[100px] justify-center rounded-full ${getStatusColor(task.status)}`}>
                          {task.status || 'Not Started'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>




        {/* Bottom Grid: Project & Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-4 lg:gap-6">

          <div id="projectsCard" className='shadow border-[#E5E7EB] rounded-[10px]  p-4 col-span-2'>
            <div className="header flex justify-between items-center border-b border-[#E5E7EB] p-[16px]">
              <h1 className="font-semibold  text-[22px] ">
                Projects
              </h1>
              <span className="text-gray-500">
                <CalendarClock />
              </span>
            </div>
            <div className="main-content">
              {
                sampleProjects.map((project) => (
                  <ProjectCard name={project.name} owner={project.owner} status={project.status} key={project.id} />
                ))
              }
            </div>
          </div>

          <div id="activitiesCard" className='shadow border-[#E5E7EB] rounded-[10px]  p-4 col-span- md:col-span-2 lg:col-span-1'>
            <div className="header flex justify-between items-center border-b border-[#E5E7EB] p-[16px]">
              <h1 className="font-semibold  text-[22px] ">
                Recent Activity
              </h1>
            </div>
            <div className="main-content">
              {activities?.map((activity, idx) => (
                <ActivityCard key={idx} title={activity.title} date={"2025-12-31"} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;