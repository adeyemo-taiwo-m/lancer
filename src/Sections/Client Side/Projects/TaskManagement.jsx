import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, Plus, CheckCircle, Clock, AlertCircle, Ellipsis, ChevronUp } from 'lucide-react';
import { useParams } from 'react-router-dom';
import TableComponent from '../../../utils/table/TableComponent';
import Modal from '../../../utils/modal/modal';
import usePost from '../../../hooks/services/usePost';
import useAxiosPrivate from '../../../Components/axios/useAxiosPrivate';
import { extractProjectItems, extractProjectTeams } from '../../../utils/api/projectAdapters';

const TaskManagementComponent = ({ project }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id ?? project?.project_id ?? routeId ?? sessionStorage.getItem('PROJECT_ID');

  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [taskId, setTaskId] = useState(0);
  const [assignees, setAssignees] = useState([]);
  const [formValue, setFormValue] = useState({
    title: '',
    description: '',
    priority: 'P1',
    file: null,
    completion_time: '',
    worker: '',
    team_id: '',
  });
  const { postData, loading, success } = usePost();
  const formRef = useRef(null);
  const request = useAxiosPrivate();

  const handleClick = (id) => {
    setIsShown((prev) => !prev);
    if (!isShown) {
      const tableRow = tasks.find((t) => t.id === id);
      setTaskId(tableRow?.id ?? 0);
    } else {
      setTaskId(0);
    }
  };

  const normalizeTaskRow = (item, idx) => {
    const assigneeName =
      item?.assignee ||
      item?.assignee_name ||
      item?.assignee_full_name ||
      item?.submitter?.name ||
      item?.worker?.full_name ||
      item?.worker?.name ||
      (item?.worker?.firstname
        ? `${item.worker.firstname} ${item.worker.lastname || ''}`.trim()
        : item?.assigned_to?.full_name ||
          item?.assigned_to?.name ||
          (item?.assigned_to?.firstname
            ? `${item.assigned_to.firstname} ${item.assigned_to.lastname || ''}`.trim()
            : 'Unassigned'));
    const title =
      item?.title ||
      item?.item_title ||
      item?.entry_title ||
      item?.task_title ||
      item?.task ||
      'Untitled Task';
    return {
      ...item,
      id: item?.id ?? item?.item_id ?? item?.task_id ?? idx,
      task: title,
      title,
      task_objective: item?.description || item?.task_objective || item?.summary || '',
      assignee: assigneeName,
      status: item?.status || 'to-do',
    };
  };

  const tableHeaderColumn = [
    {
      columnLabel: 'Task',
      render: (row) => (
        <span
          className="text-sm font-medium text-gray-900 cursor-pointer inline-flex gap-4"
          onClick={() => handleClick(row.id)}
        >
          {row.task} {taskId === row.id && <ChevronUp />}
        </span>
      ),
      id: 1,
    },
    {
      columnLabel: 'Assignee',
      render: (row) => <span className="text-sm font-medium text-gray-700">{row.assignee}</span>,
      id: 2,
    },
    {
      columnLabel: 'Status',
      render: (row) => <span>{getStatusBadge(row.status)}</span>,
      id: 3,
    },
    {
      columnLabel: 'Task Objective',
      render: (row) => <span className="text-sm font-medium text-gray-700">{row.task_objective}</span>,
      id: 4,
    },
    {
      columnLabel: 'Action',
      render: () => (
        <span className="text-sm font-medium text-blue-700">
          <Ellipsis />
        </span>
      ),
      id: 5,
    },
  ];

  const priorities = [
    { id: 1, label: 'P0 - Critical', value: 'P0' },
    { id: 2, label: 'P1 - High', value: 'P1' },
    { id: 3, label: 'P2 - Medium', value: 'P2' },
    { id: 4, label: 'P3 - Low', value: 'P3' },
  ];

  const fetchProjectItems = useCallback(async () => {
    if (!projectId) {
      setError('No project ID available');
      return;
    }
    setIsLoadingItems(true);
    setError(null);
    try {
      const [itemsRes, teamsRes] = await Promise.allSettled([
        request.get(`projects/${projectId}/items`),
        request.get(`projects/${projectId}/teams`),
      ]);

      if (itemsRes.status === 'fulfilled' && itemsRes.value?.data) {
        const extracted = extractProjectItems(itemsRes.value.data);
        const sourceItems =
          extracted.items.length > 0
            ? extracted.items
            : Array.isArray(project?.recent_tasks) && project.recent_tasks.length > 0
            ? project.recent_tasks
            : Array.isArray(project?.tasks)
            ? project.tasks
            : [];
        const normalized = sourceItems.map(normalizeTaskRow);
        setTasks(normalized);
        setFilteredTasks(normalized);
      } else if (Array.isArray(project?.recent_tasks) || Array.isArray(project?.tasks)) {
        const sourceItems =
          Array.isArray(project?.recent_tasks) && project.recent_tasks.length > 0
            ? project.recent_tasks
            : project?.tasks || [];
        const fallback = sourceItems.map(normalizeTaskRow);
        setTasks(fallback);
        setFilteredTasks(fallback);
      } else if (itemsRes.status === 'rejected') {
        setError(
          itemsRes.reason?.response?.data?.error_message ||
            itemsRes.reason?.message ||
            'Failed to load project items.'
        );
      }

      const teamSource =
        teamsRes.status === 'fulfilled' && teamsRes.value?.data
          ? extractProjectTeams(teamsRes.value.data)
          : extractProjectTeams({
              teams_data: {
                teams: project?.teams || project?.jobs || [],
                members: project?.members || [],
              },
            });

      setAssignees(
        teamSource.members.map((w) => ({
          worker_id: w.user_id ?? w.id,
          assignee:
            `${w.firstname || ''} ${w.lastname || ''}`.trim() ||
            w.full_name ||
            w.name ||
            w.email ||
            'Member',
          team_id: w.team_id ?? teamSource.teams?.[0]?.id ?? teamSource.teams?.[0]?.team_id ?? '',
        }))
      );
      if (teamSource.teams.length === 1) {
        const defaultTeamId = teamSource.teams[0]?.id ?? teamSource.teams[0]?.team_id ?? '';
        if (defaultTeamId) {
          setFormValue((prev) => (prev.team_id ? prev : { ...prev, team_id: defaultTeamId }));
        }
      }
    } finally {
      setIsLoadingItems(false);
    }
  }, [projectId, project?.tasks, project?.recent_tasks, project?.teams, project?.jobs, project?.members, request]);

  useEffect(() => {
    fetchProjectItems();
  }, [fetchProjectItems]);

  const getStatusBadge = (status) => {
    const normalized = String(status || 'to-do').trim().toLowerCase();
    switch (normalized) {
      case 'completed':
      case 'achieved':
        return (
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-green-700" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
              Completed
            </span>
          </div>
        );
      case 'in-progress':
      case 'in_progress':
        return (
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-blue-700" />
            <span className="inline-flex text-nowrap items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
              In Progress
            </span>
          </div>
        );
      case 'submitted':
        return (
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-purple-700" />
            <span className="inline-flex text-nowrap items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
              Submitted
            </span>
          </div>
        );
      case 'blocked':
        return (
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-red-700" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
              Blocked
            </span>
          </div>
        );
      case 'returned':
        return (
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-amber-700" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
              Returned
            </span>
          </div>
        );
      case 'pending':
        return (
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-orange-700" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
              Pending
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-gray-500" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-nowrap rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              To Do
            </span>
          </div>
        );
    }
  };

  const createTask = () => {
    setIsOpen(true);
  };

  const handleCreateTask = (event) => {
    event.preventDefault();
    if (!projectId) return;

    const formData = new FormData();
    formData.append('item_type', 'task');
    if (formValue.title) formData.append('title', formValue.title);
    if (formValue.description) formData.append('description', formValue.description);
    if (formValue.priority) formData.append('priority', formValue.priority);
    if (formValue.completion_time) {
      formData.append('completion_time', String(Number(formValue.completion_time) || 0));
    }
    if (formValue.team_id) formData.append('team_id', String(formValue.team_id));
    if (formValue.worker) formData.append('worker', String(formValue.worker));
    if (formValue.file && formValue.file[1]) {
      formData.append('file', formValue.file[1], formValue.file[0]);
    }

    postData(`projects/${projectId}/items`, formData);
  };

  useEffect(() => {
    if (success) {
      formRef?.current?.reset();
      setFormValue({
        title: '',
        description: '',
        priority: 'P1',
        file: null,
        completion_time: '',
        worker: '',
        team_id: '',
      });
      setIsOpen(false);
      fetchProjectItems();
    }
  }, [success, fetchProjectItems]);

  // Filter tasks based on tab and search
  useEffect(() => {
    let filtered = [...tasks];

    if (activeTab === 'in_progress') {
      filtered = filtered.filter((t) => {
        const s = String(t.status || '').toLowerCase();
        return s === 'in-progress' || s === 'in_progress' || s === 'in progress';
      });
    } else if (activeTab === 'completed') {
      filtered = filtered.filter((t) => {
        const s = String(t.status || '').toLowerCase();
        return s === 'completed' || s === 'achieved';
      });
    } else if (activeTab === 'pending') {
      filtered = filtered.filter((t) => {
        const s = String(t.status || '').toLowerCase();
        return ['to-do', 'pending', 'submitted', 'returned', 'blocked'].includes(s);
      });
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          String(t.title || t.task || '').toLowerCase().includes(q) ||
          String(t.assignee || '').toLowerCase().includes(q)
      );
    }

    setFilteredTasks(filtered);
  }, [activeTab, searchQuery, tasks]);

  if (isLoadingItems) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="p-4">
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
          tableBodyList={filteredTasks}
          taskId={taskId}
          taskInfo={tasks}
        />
      </div>
        <Modal open={isOpen} onClose={(open) => setIsOpen(!open)} modalTitle={'Create Task'} type={'l'}>
            <div className='px-4 py-2'>
              <form onSubmit={handleCreateTask} ref={formRef}>
                <div className='flex justify-between items-center gap-4 flex-wrap'>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_title">Task Title</label>
                    <input
                      id="task_title"
                      type="text"
                      placeholder="Enter a task title..."
                      className="border border-gray-400 p-2 rounded-xl"
                      onChange={(e) =>
                        setFormValue((prev) => ({ ...prev, title: e.target.value }))
                      }
                    />
                  </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_obj">Task Objective</label>
                    <textarea
                      id="task_obj"
                      rows={5}
                      placeholder="Enter a task Objective..."
                      className="border border-gray-400 p-2 rounded-xl"
                      onChange={(e) =>
                        setFormValue((prev) => ({ ...prev, description: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className='flex justify-between items-center gap-4 md:flex-nowrap flex-wrap'>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="task_prio">Task Priority</label>
                    <select
                      name="task_prio"
                      id="task_prio"
                      value={formValue.priority}
                      className="border border-gray-400 p-2 rounded-xl"
                      onChange={(e) =>
                        setFormValue((prev) => ({ ...prev, priority: e.target.value }))
                      }
                    >
                      <option value="">--select priority--</option>
                      {priorities.map((p) => (
                        <option key={`${p.id}`} value={`${p.value}`}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="freelancers">Select Assignee</label>
                    <select
                      name="freelancers"
                      id="freelancers"
                      className="border border-gray-400 p-2 rounded-xl"
                      onChange={(e) => {
                        const selectedId = e.target.value;
                        const selected = assignees.find(
                          (t) => String(t.worker_id) === String(selectedId)
                        );
                        setFormValue((prev) => ({
                          ...prev,
                          worker: selected?.worker_id ?? '',
                          team_id: selected?.team_id ?? prev.team_id,
                        }));
                      }}
                    >
                      <option value="">--select assignee--</option>
                      {assignees.map((t, idx) => (
                        <option key={idx} value={`${t.worker_id}`}>
                          {t.assignee}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                  <div className='flex flex-col gap-2 w-full'>
                    <label htmlFor="completion_time">Task Completion Time (hours)</label>
                    <input
                      id="completion_time"
                      type="number"
                      min="1"
                      placeholder="Enter completion time duration..."
                      className="border border-gray-400 p-2 rounded-xl"
                      onChange={(e) =>
                        setFormValue((prev) => ({ ...prev, completion_time: e.target.value }))
                      }
                    />
                  </div>
                <div>
                  <input
                    type="file"
                    onChange={(e) => {
                      const picked = e.target.files?.[0];
                      if (picked) {
                        setFormValue((prev) => ({ ...prev, file: [picked.name, picked] }));
                      }
                    }}
                  />
                </div>
                <div className='
                flex items-center justify-center border border-transparent mt-4 cursor-pointer
                rounded-xl py-4 px-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors
                '><button disabled={loading} className='w-full cursor-pointer' type='submit'>{ !loading ? 'Create Task' : 'Creating Task...'}</button></div>
              </form>
            </div>
        </Modal>
    </div>

  );
};

export default TaskManagementComponent;