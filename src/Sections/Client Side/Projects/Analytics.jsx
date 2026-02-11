import React, { useState, useEffect } from 'react';
import TaskAnalytics from './Analytics/TaskAnalytics';
import taskActivation from '../../../assets/Images/PNG/task-frame-1.png';
import taskMile from '../../../assets/Images/PNG/task-frame-2.png';
import taskTask from '../../../assets/Images/PNG/task-frame-3.png';
import taskRisk from '../../../assets/Images/PNG/task-frame-4.png';
import { TrendingUp, Clock, Users, BarChart3 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import MilestoneAnalytics from './Analytics/MilestoneAnalytics';
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getEstimatedDate } from '../../../store/slices/dateformatterSlice';
import TeamsAnalytics from './Analytics/TeamsAnalytics';

const AnalyticsComponent = ({ project }) => {
  const [projectData, setProjectData] = useState(null);
  const [error, setError] = useState(null);
  const [milestone, setMilestone] = useState(0);
  const [totalMilestone, setTotalMilestone] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks')
  const [tableBodyArray, setTableBodyArray] = useState([]);
  const [role, setRole] = useState([]);

  const {estimatedDate} = useSelector((state)=> state.formatter);

  const dispatch = useDispatch();



  const updateAnalytics = useCallback(()=>{
      setProjectData(project);
      console.log(project)
      dispatch(getEstimatedDate({estimatedDate: milestone.init_date, projectDuration: milestone.duration }))
      let milestonesCount = 0;
        const tableArray = []
      setTotalMilestone(project?.milestones);
      project?.milestones?.forEach((milestone)=>{
        if(milestone?.analytics.status === 'on-track'){
          milestonesCount++;
          setMilestone(milestonesCount);
        }
        tableArray.push(
          {'milestone': milestone.milestone_title, 'due date': estimatedDate, 'progress': `${milestone.analytics.completion_percent}%`, 'status': milestone.status}
        );
      })
      let teamsList = [];
      let f;
      let l;
      let firstname;
      let lastname;
      project.jobs?.forEach((job)=>{
        job.employed_worker_info?.forEach((w)=>{
          f = w.firstname?.charAt(0);
          l = w.lastname?.charAt(0);
          firstname = w.firstname;
          lastname = w.lastname;
        })
        teamsList.push(
          {
            np: `${f+l}`, 
            firstname: firstname, 
            lastname: lastname, 
            role: job.job_title, 
            completed: job?.analytics?.tasks_completed, 
            status: job?.status
          });
      })
      setRole(teamsList);
      setTableBodyArray(tableArray);
      
  }, [project])
  useEffect(() => {
    if (project) {
      updateAnalytics();
    } else {
      setError('No project data provided');
    }
  }, [project]);

 

  if (error || !projectData) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">{error || 'No analytics data available'}</p>
        </div>
      </div>
    );
  }



  const AnalyticsMetrics = ({metricKey, analyticTitile, analyticValue, analyticsIcon})=>{
    return ( 
      <div className='bg-[#F9FAFB] p-4 rounded-lg flex flex-col items-start justify-around gap-4' >
            <div className='flex justify-between w-full'>
              <p className="text-sm text-gray-500 mb-2">{analyticTitile}</p>
              <img src={analyticsIcon} alt="icon" style={{width: '25px', objectFit: 'contain'}} />
            </div>
            
            {(metricKey === 'Average Completion' && analyticValue === '') ? <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${project.analytics.completion_percent}%` }}
              />
            </div> : 
              <p className="text-base font-bold text-gray-700 ">{analyticValue}</p>
            }
            {metricKey === 'Average Completion' && <div className="flex justify-between text-xs text-gray-600 flex justify-between w-full">
              <span>{project.analytics.completion_percent}% Completed</span>
              <span>{totalMilestone?.length} total</span>
            </div>}
      </div>)
    
  }

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b mb-5 border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Performance Metrics</h2>
          </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4">
          {/* Task Completion Rate */}
          <AnalyticsMetrics 
            metricKey={'Average Completion'} 
            analyticTitile={'Average Completion'}
            analyticsIcon={taskActivation}
            analyticValue={''} />

          {/* Hours Utilized */}
          <AnalyticsMetrics 
            metricKey={'Milestones'}
            analyticTitile={'Milestones'} 
            analyticsIcon={taskMile}
            analyticValue={`${milestone}/${totalMilestone?.length}`} 
          />
          {/* Team */}
          <AnalyticsMetrics 
            metricKey={'Active Task'}
            analyticTitile={'Active Task'} 
            analyticsIcon={taskTask}
            analyticValue={`${project?.analytics?.task_status_counts.completed}/${project?.analytics?.total_tasks}`} 
          />

          <AnalyticsMetrics 
            metricKey={'Risk Level'}
            analyticTitile={'Risk Level'} 
            analyticsIcon={taskRisk}
            analyticValue={project.status} 
          />
        </div>
      </div>

      {/* Charts Section */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Task Completion Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={taskCompletionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="month" 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Completed Tasks"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Hours Logged</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hoursLoggedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="week" 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '12px' }}
                />
                <Bar 
                  dataKey="hours" 
                  fill="#3B82F6" 
                  radius={[8, 8, 0, 0]}
                  name="Hours"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div> */}
      <div className='bg-white rounded-xl shadow-sm border border-gray-200'>
        <div className="flex items-center gap-1 px-6 py-2 overflow-x-auto border-b-2 border-[#E5E7EB]">
            {[
              { id: 'tasks', label: 'Tasks' },
              { id: 'teams', label: 'Teams'},
              { id: 'milestone', label: 'Milestone'},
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
                  {activeTab === tab.id && (
                    <div className="absolute -bottom-2 left-0 right-0 h-0.75 bg-[#2255D7]" />
                  )}
                </button>
              );
            })}
          </div>
          {activeTab === 'tasks' && <TaskAnalytics taskPercentage={project?.analytics?.duration_progress_percent} />}
          {activeTab === 'teams' && <TeamsAnalytics teamArray={role} />}
          {activeTab === 'milestone' && <MilestoneAnalytics tableBodyList={tableBodyArray} />}
      </div>

    </div>
  );
};

export default AnalyticsComponent;