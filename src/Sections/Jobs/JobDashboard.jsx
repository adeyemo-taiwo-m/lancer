import React, { useState, useEffect } from 'react';
import {
  Search, Filter, LayoutDashboard, List, Briefcase, DollarSign,
  Clock, CheckCircle, ChevronRight, AlertCircle, FileText
} from 'lucide-react';
import useJobs from '../../hooks/useJobs';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getEstimatedDate } from '../../store/slices/dateformatterSlice';
import Fuse from 'fuse.js';

// --- SUB-COMPONENT: Empty State ---
const EmptyJobsState = () => (
  <div className="w-full h-full bg-[#F9FAFB] overflow-y-auto">
    <div className="w-[90%] px-6 py-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Jobs</h1>
          <p className="text-sm text-gray-600">Manage your jobs and track your progress.</p>
        </div>
      </div>
      <div className="flex items-center justify-center min-h-[500px] bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <FileText className="w-16 h-16 text-gray-300" strokeWidth={1.5} />
          </div>
          <p className="text-gray-500 text-base font-medium mb-2">
            No jobs found.
          </p>
        </div>
      </div>
    </div>
  </div>
);

// --- MAIN COMPONENT ---
export default function JobsDashboard() { // <--- Receive Prop from Parent
  // 👇 Add these lines for debugging

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('tile');


  const [filteredJobs, setFilteredJobs] = useState([]);
  const [error, setError] = useState(null);
  const [weeks, setWeeks] = useState([]);
  const navigate = useNavigate()
  const { jobs, loading } = useJobs();
  const dispatch = useDispatch();
  const { estimatedDate, progress } = useSelector((state) => state.formatter);

  const [searchParams, setSearchParams] = useSearchParams()
  useEffect(() => {
    let tab = searchParams.get("tab");
    let allowed = ['all', 'active', 'completed']
    if (tab && allowed.includes(tab)) setActiveTab(searchParams.get("tab"))
  }, [])

  const processJobsData = (jobs) => {
    return jobs?.map(job => {

      // A. UPDATED TITLE LOGIC: Use first task title if available
      let displayTitle = job.job_title || 'Untitled Job';
      if (job.tasks && job.tasks.length > 0 && job.tasks[0].title) {
        displayTitle = job.tasks[0].title;
      }

      // B. Calculate Price (Dummy logic)
      const teamSize = job.employed_worker_info?.length || 0;
      const durationVal = job.duration || 1;
      const budget = teamSize > 0 ? (teamSize * 500 * durationVal) : (500 * durationVal);

      // C. Process Team Members
      const teamMembers = (job.employed_worker_info || []).map(worker => ({
        id: worker.id,
        initials: `${worker.firstname?.[0] || ''}${worker.lastname?.[0] || ''}`.toUpperCase(),
        color: getRandomColor(),
        name: `${worker.firstname} ${worker.lastname}`,
        role: worker.skill
      }));

      // D. Calculate Progress
      let progress = 0;
      if (job.tasks && job.tasks.length > 0) {
        const completedTasks = job.tasks.filter(t => t.status === 'completed' || t.status === 'done').length;
        progress = Math.round((completedTasks / job.tasks.length) * 100);
      } else {
        progress = job.status === 'completed' ? 100 : 5;
      }

      const duration = job.duration ? `${job.duration} week${job.duration > 1 ? 's' : ''}` : 'TBD';

      const statusMap = {
        'active': 'In Progress',
        'ongoing': 'In Progress',
        'completed': 'Completed',
        'pending': 'Pending'
      };
      const formattedStatus = statusMap[job.status?.toLowerCase()] || job.status || 'Pending';

      return {
        id: job.id,
        title: displayTitle,
        company: `Project #${job.project_id}`,
        description: job.metrics || 'No description provided.',
        price: Math.round(budget),
        duration: duration,
        status: formattedStatus,
        progress: progress,
        teamMembers: teamMembers,
        rawJob: job
      };
    });
  };

  const getRandomColor = () => {
    const colors = ['bg-pink-200', 'bg-blue-200', 'bg-green-200', 'bg-purple-200', 'bg-yellow-200', 'bg-red-200'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const getStatusBadge = (job) => {
    if (job.status === 'Completed') {
      return (
        <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
          <CheckCircle className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    }
    if (job.status === 'In Progress') {
      return (
        <span className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
          <Clock className="w-3.5 h-3.5" />
          In Progress
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full">
        <AlertCircle className="w-3.5 h-3.5" />
        {job.status}
      </span>
    );
  };
  // --- 3. EFFECTS ---
  useEffect(() => {
    if (jobs) {
      processJobsData(jobs)
      let filtered = [];
      let filterJobList = []
      switch (activeTab) {
        case 'active':
          filtered = jobs.filter(j => j.status === 'In Progress');
          break;
        case 'completed':
          filtered = jobs.filter(j => j.status === 'Completed');
        default:
          filtered = jobs;
          break;
      }

      if (searchQuery) {
        const fuse = new Fuse(jobs, {
          keys: ["job_title", "company"],
          includeScore: true,
          threshold: 0.4
        })

        const results = fuse.search(searchQuery)

        filtered = results.sort((a, b) => a.score - b.score).map((result => result.item))
      }

      setFilteredJobs(filtered)
    }

  }, [activeTab, searchQuery, jobs]);


  // TODO: Correctly map through the jobs and dispatch individually
  useEffect(() => {
    let job;
    jobs?.forEach((j) => {
      job = j;
    })
    const projectStat = {
      estimatedDate: job?.init_date,
      projectDuration: job?.duration,
    }
    dispatch(getEstimatedDate(projectStat));
    if (job) {
      const startDate = new Date(job?.init_date);
      const endDate = new Date(estimatedDate);
      const diffInMS = Math.abs((endDate - startDate));
      const remainingWeeks = Math.floor((diffInMS / (1000 * 60 * 60 * 24 * 7)));
      setWeeks(prevWeek => [...prevWeek, remainingWeeks]);
    }
  }, [jobs])

  const handleJob = (jobId) => {
    sessionStorage.setItem('JOB_ID', jobId);
    navigate(`/freelancer-dashboard/jobs/${jobId}`)
  }


  // --- 4. RENDER ---
  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (!loading && jobs?.length === 0 && !error) {
    return <EmptyJobsState />;
  }

  return (
    <div className="w-full h-full bg-[#F9FAFB] overflow-y-auto">
      <div className="w-full px-6 py-6 pb-24">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Jobs</h1>
            <p className="text-sm text-gray-600">Manage your jobs and track your progress.</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
            <button onClick={() => {
              window.location.reload();
            }}
              className="ml-4 underline font-medium">Retry</button>
          </div>
        )}

        <section className='main-section rounded-lg min-h-screen w-full bg-white'>
          {/* Tabs and Controls */}
          <div className="bg-white mb-6 border-b-2 border-gray-200">
            <div className="flex items-center justify-between px-6 py-4 flex-wrap gap-4">

              {/* Tabs */}
              <div className="flex items-center gap-2">
                {['all', 'active', 'completed'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setSearchParams({ tab })
                      setActiveTab(tab)
                    }}
                    className={`px-4 py-2 font-medium text-sm rounded-lg transition-colors capitalize ${activeTab === tab
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                  >
                    {tab === 'all' ? 'All Jobs' : tab}
                  </button>
                ))}
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search Jobs"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter size={18} className="text-gray-600" />
                </button>
                <button
                  onClick={() => setViewMode('tile')}
                  className={`p-2 border rounded-lg transition-colors ${viewMode === 'tile' ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  <LayoutDashboard size={18} className={viewMode === 'tile' ? 'text-blue-600' : 'text-gray-600'} />
                </button>
                <button
                  onClick={() => setViewMode('line')}
                  className={`p-2 border rounded-lg transition-colors ${viewMode === 'line' ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  <List size={18} className={viewMode === 'line' ? 'text-blue-600' : 'text-gray-600'} />
                </button>
              </div>
            </div>
          </div>

          {/* Jobs Content */}
          {filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No jobs match your filter.</p>
            </div>
          ) : viewMode === 'tile' ? (
            // TILE VIEW
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mx-6 pb-6">
              {filteredJobs.map((job, index) => (
                <div key={job.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden">
                  <div className="pt-[10px] pb-[6px]">
                    <div className="flex items-start justify-between mb-4 px-4">
                      <div className='flex gap-3 items-center'>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Briefcase className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className='flex flex-col gap-1' >
                          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{job.job_title}</h3>
                          {/* <p className="text-sm text-gray-500 mb-4">{job.metrics}</p> */}
                        </div>
                      </div>
                      {getStatusBadge(job)}
                    </div>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 px-4 leading-relaxed h-10">
                      {job.metrics}
                    </p>

                    <div className="border-t border-gray-100 mt-4 bg-[#F9FAFB]">

                      <div className="flex items-start justify-between px-4 pt-6 mb-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-sm">
                            <DollarSign size={16} className="text-gray-400" />
                            <span className="font-medium text-gray-900">{job.price} fixed price</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Clock size={16} className="text-gray-400" />
                            <span className="text-gray-600">Duration: {weeks[index]} {weeks[index] === 1 ? 'Week' : 'Weeks'} </span>
                          </div>
                        </div>

                        <div className="flex -space-x-2">
                          {job.employed_worker_info?.slice(0, 3).map((member) => (
                            <div
                              key={member.id}
                              className={`w-8 h-8 ${member.color} rounded-full border-2 border-white flex items-center justify-center text-xs font-medium text-gray-700`}
                            >
                              {member.initials}
                            </div>
                          ))}
                          {job.employed_worker_info?.length > 3 && (
                            <div className="w-8 h-8 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium text-gray-700">
                              +{job.employed_worker_info.length - 3}
                            </div>
                          )}
                          {job.employed_worker_info?.length === 0 && (
                            <div className="w-8 h-8 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center text-xs text-gray-400">--</div>
                          )}
                        </div>
                      </div>

                      <div className="mb-6 px-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-gray-600">Progress</span>
                          <span className="text-sm font-semibold text-gray-900">{Math.floor(job?.analytics['duration_progress_percent'])}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.floor(job?.analytics['duration_progress_percent'])}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end px-4">
                        <button
                          // CRITICAL: Calling parent prop
                          onClick={() => handleJob(job.id)}
                          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // LIST VIEW (TABLE)
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mx-6 mb-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Job Title</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Budget</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Duration</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700">Progress</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Briefcase size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 line-clamp-1">{job.job_title}</p>
                            <p className="text-xs text-gray-500">{job.company}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">${job.price?.toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{job.duration}</p>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(job)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900">{job.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          // CRITICAL: Calling parent prop
                          onClick={() => handleJob(job.id)}
                          className="inline-flex items-center justify-center text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div >
  );
}