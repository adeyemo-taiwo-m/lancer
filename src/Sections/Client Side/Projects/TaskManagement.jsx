import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, Plus, CheckCircle, Clock, AlertCircle, Ellipsis, ChevronUp } from 'lucide-react';
import TableComponent from '../../../utils/table/TableComponent';
import Modal from '../../../utils/modal/modal';
import usePost from '../../../hooks/services/usePost';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';


const PROJECT_URL = 'projects';

const TaskManagementComponent = ({ project }) => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [projectData, setProjectData] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subMenu, setSubmenu] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [taskId, setTaskId] = useState(0);
  const [freelancers, setFreeLancers] = useState([]);
  const [formValue, setFormValue] = useState({
    task_title: '',
    task_objective: '',
    task_priority: '',
    file: null,
    completion_time: 0,
    freelancer_id: 0, 
    job_id: 0,
    project_id: 0,
    status: 'to-do'
  });
  const {postData, loading, success} = usePost();
  const formRef = useRef(null);
  const request = useAxiosPrivate();

  const handleClick = (id)=>{
    setIsShown(prev => prev =! prev);
    if(isShown){
      const tableRow = tasks.find((t)=> t.id === id);
      setTaskId(tableRow.id);
    }else{
      setTaskId(0);
    }
  }


  const tableHeaderColumn = [
    {columnLabel: 'Task', render: (row)=> <span className="text-sm font-medium text-gray-900 cursor-pointer inline-flex gap-4" onClick={()=> handleClick(row.id)}>{row.task} { taskId == row.id && <ChevronUp /> }</span>, id: 1},
    {columnLabel: 'Assignee', render: (row)=> <span className="text-sm font-medium text-gray-700">{row.assignee}</span>, id: 2 },
    {columnLabel: 'Status', render: (row)=> <span>{getStatusBadge(row.status)}</span>, id: 3 },
    {columnLabel: 'Task Objective', render: (row)=> <span className="text-sm font-medium text-gray-700">{row.task_objective}</span>, id: 4 },
    {columnLabel: 'Action', render: (row)=> <span className="text-sm font-medium text-blue-700"><Ellipsis /></span>, id: 5 }
  ]

  const priorities = [
    {id: 1, label: 'High', value: 'p0'},
    {id: 2, label: 'Important', value: 'p1'},
    {id: 3, label: 'Critical', value: 'p2'},
    {id: 4, label: 'Low', value: 'p3'},
  ]

  useEffect(() => {
    if (project) {
      setProjectData(project);
      setError(null);
      processTasksData(project);
    } else {
      setError('No project data provided');
    }
  }, [project]);

  const processTasksData = (data) => {
    if (!data || !data.jobs) return;

    const processedTasks = []
    //fls map all freelancers/assignee
    const fls = [];
    data.jobs.forEach((j)=>{
      j.employed_worker_info.forEach((w)=>{
        const f = w.firstname;
        const l = w.lastname;
        const fn = `${f} ${l}`;
        fls.push({ freelancer_id: w.id, assignee: fn, job_id: j.id, project_id: j.project_id});
      })
    })
    

    data.tasks.forEach((task, index) => {
      // Create tasks from employed workers
      processedTasks.push(task);
    });
    setFreeLancers(fls);
    setTasks(processedTasks);
    setFilteredTasks(processedTasks);
  };

  const calculateDueDate = (initDate, durationMonths) => {
    const date = new Date(initDate);
    date.setMonth(date.getMonth() + durationMonths);
    return date;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return (
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className='text-green-700' />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Completed
            </span>
          </div>
        );
      case 'in_progress':
        return (
          <div className="flex items-center gap-2">
            <Clock size={14} className='text-blue-700' />
            <span className="inline-flex text-nowrap items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
              In Progress
            </span>
          </div>
        );
      case 'pending':
        return (
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className='text-orange-700' />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
              Pending
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2">
            <Clock size={14} className='text-gray-500' />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-nowrap rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              {'Not Started'}
            </span>
          </div>
        );
    }
  };

  const handleEdit = (taskId, index) => {
    index = index += 1;
    taskId = index;
    // if(taskId = index){
    //   setSubmenu(true);
    // }else{
    //   setSubmenu(false)
    // }
  };

  const createTask = () => {
    setIsOpen(true)
  }

  const fetchProjectData = async()=>{
    const id = sessionStorage.getItem('PROJECT_ID');
    const response =  await request.get(`${PROJECT_URL}/${id}`);
    if(response.status === 200 || response.status == 201){
      if(response.data){
        setProjectData(response.data);
        processTasksData(response.data);
      }
    }
  }

  const handleCreateTask = (event) => {
    event.preventDefault();
    
    const formData = new FormData()
    for( let [key, value] of Object.entries(formValue)){
      if(value === "" || value === undefined) return;
      formData.append(key, value);
    }
    postData('task', formData);
  }

  const handleComplete = (task) => {
    console.log('Completing task:', task);
    // Add your complete logic here
  };


  useEffect(()=>{
    if(success){
      formRef?.current.reset();
      setFormValue({
        task_title: '',
        task_objective: '',
        task_priority: '',
        file: null,
        completion_time: 0,
        freelancer_id: 0, 
        job_id: 0,
        project_id: 0,
        status: 'to-do'
      });
      setIsOpen(false);
      fetchProjectData();
    }
  }, [success])

  // Filter tasks based on tab and search
  useEffect(() => {
    let filtered = [...tasks];

    // Filter by tab
    if (activeTab === 'in_progress') {
      filtered = filtered.filter(t => t.status === 'In Progress');
    } else if (activeTab === 'completed') {
      filtered = filtered.filter(t => t.status === 'Completed');
    } else if (activeTab === 'pending') {
      filtered = filtered.filter(t => t.status === 'Pending');
    }

    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.assignee.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredTasks(filtered);
  }, [activeTab, searchQuery, tasks]);

  if (error || !projectData) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">{error || 'No task data available'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className=" p-4"  onClick={()=> setSubmenu(0)}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search tasks"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Filter size={18} className="text-gray-600" />
            </button>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          onClick={createTask}
          >
            <Plus size={18} />
            Create Task
          </button>
        </div>
      </div>

      {/* Tabs and Task List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex items-center gap-1 px-6 py-3">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'all'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              All Tasks
            </button>
            <button
              onClick={() => setActiveTab('in_progress')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'in_progress'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'completed'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Completed
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'pending'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              Pending
            </button>
          </div>
        </div>

        {/* Task Table */}
        <TableComponent 
          tableHeadList={tableHeaderColumn} 
          tableBodyList={filteredTasks.length > 0 ? filteredTasks : tasks}
          taskId={taskId}
          taskInfo={tasks}
        />
      </div>
        <Modal open={isOpen} onClose={(open)=> setIsOpen(!open)} modalTitle={'Create Task'} type={'l'}>
            <div className='px-4 py-2'>
              <form onSubmit={handleCreateTask} ref={formRef}>
                <div className='flex justify-between items-center gap-4 flex-wrap'>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_title" >Task Title</label>
                    <input type="text" placeholder='Enter a task title...' className='border border-gray-400 p-2 rounded-xl' onChange=
                    {(e)=>setFormValue((prev)=>{
                      return {...prev, task_title: e.target.value}
                    })} />
                  </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_obj" >Task Objective</label>
                    <textarea  rows={5} type="text" placeholder='Enter a task Objective...' className='border border-gray-400 p-2 rounded-xl' 
                    onChange={(e)=> setFormValue((prev)=>{
                      return { ...prev, task_objective: e.target.value}
                    })} ></textarea>
                  </div>
                </div>
                <div className='flex justify-between items-center gap-4 md:flex-nowrap flex-wrap'>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_prio" >Task Priority</label>
                    <select name="task_prio" id="task_prio" className='border border-gray-400 p-2 rounded-xl'
                    onChange={(e)=> setFormValue((prev)=>{
                      return {...prev, task_priority: e.target.value}
                    })}
                    >
                      <option value="">--select priority--</option>
                      {priorities.map((p)=>{
                        return <option key={`${p.id}`} value={`${p.value}`}>{p.label}</option>
                      })}
                    </select>
                  </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="Select freelancer">Select Freelancer</label>
                    <select name="freelancers" id="freelancers" 
                      className='border border-gray-400 p-2 rounded-xl'
                      onChange={(e)=>{
                        const task = e.target.value;
                        const selectedTask = freelancers.find((t)=> t.freelancer_id === Number(task));
                        if(!selectedTask) return;
                          setFormValue((prev)=>{
                            return {...prev, 
                              project_id: selectedTask.project_id, 
                              job_id: selectedTask.job_id, freelancer_id: selectedTask.freelancer_id }
                          })
                      }}
                     >
                      <option value="">--select freelancer--</option>
                      {freelancers.map((t, idx)=>{
                        return <option key={idx} value={`${t.freelancer_id}`} >{t.assignee}</option>
                      })}
                    </select>
                  </div>
                </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_title" >Task Completion Time</label>
                    <input type="text" placeholder='Enter completion time duration...' className='border border-gray-400 p-2 rounded-xl' onChange=
                    {(e)=>setFormValue((prev)=>{
                      return {...prev, completion_time: e.target.value}
                    })} />
                  </div>
                <div>
                  <input type="file" onChange={(e)=> setFormValue((prev)=>{
                    return {...prev, file: [e.target.files[0].name, e.target.files[0]]}
                  })} />
                </div>
                <div className='
                flex items-center justify-center border border-transparent mt-4 cursor-pointer
                rounded-xl py-4 px-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors
                '><button disabled={loading} className='w-full cursor-pointer' type='submit'>{ !loading ?  'Create Task' : 'Creaating Task...'}</button></div>
              </form>
            </div>
        </Modal>
    </div>

  );
};

export default TaskManagementComponent;