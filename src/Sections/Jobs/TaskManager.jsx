import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';

export default function TaskDashboard({ tasks = [], jobTitle = "Untitled Job", startDate = null }) {
  const [activeFilter, setActiveFilter] = useState('All Tasks');
  const [searchQuery, setSearchQuery] = useState('');

  // --- 1. Helper: Calculate Due Date ---
  const getDueDate = (task) => {
    // Priority 1: Use specific submission_time from API if available
    if (task.submission_time) {
       const date = new Date(task.submission_time);
       return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    // Priority 2: Calculate based on Project Start Date + Duration (days)
    if (startDate && task.completion_time) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + parseInt(task.completion_time));
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    return 'TBD';
  };

  // --- 2. Helper: Status Badge Styles ---
  const getStatusStyles = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'done') return 'bg-green-100 text-green-800';
    if (s === 'in progress' || s === 'active' || s === 'ongoing') return 'bg-yellow-100 text-yellow-800';
    if (s === 'to-do' || s === 'pending' || s === 'not started') return 'bg-red-100 text-red-800';
    if (s === 'in review') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  const formatStatusText = (status) => {
     if(!status) return 'Pending';
     const s = status.toLowerCase();
     if (s === 'to-do') return 'Not Started';
     return status.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // --- 3. Filters ---
  const filters = ['All Tasks', 'In Progress', 'Completed', 'Pending'];

  // --- 4. Filter Logic ---
  const filteredTasks = tasks.filter(task => {
    const taskStatus = (task.status || 'pending').toLowerCase();
    
    // A. Status Matching
    let matchesFilter = false;
    if (activeFilter === 'All Tasks') {
      matchesFilter = true;
    } else if (activeFilter === 'Completed') {
      matchesFilter = taskStatus === 'completed' || taskStatus === 'done';
    } else if (activeFilter === 'In Progress') {
      matchesFilter = taskStatus === 'in progress' || taskStatus === 'active';
    } else if (activeFilter === 'Pending') {
      matchesFilter = taskStatus === 'to-do' || taskStatus === 'pending' || taskStatus === 'not started';
    }

    // B. Search Matching
    const matchesSearch = (task.title || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="w-full h-full"> 
      <div className="space-y-6">
        
        {/* Search and Filter Section */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search tasks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-[400px] pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
             <button className="ml-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center">
                <Filter className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Task Assigned</h2>
          </div>

          {/* Filter Tabs */}
          <div className="px-6 py-4 border-b border-gray-100 bg-white">
            <div className="flex gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeFilter === filter
                      ? 'bg-blue-100 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-white border-b border-gray-100">
            <div className="col-span-4 text-sm font-semibold text-gray-500">Task</div>
            <div className="col-span-3 text-sm font-semibold text-gray-500">Job</div>
            <div className="col-span-2 text-sm font-semibold text-gray-500">Due Date</div>
            <div className="col-span-2 text-sm font-semibold text-gray-500">Status</div>
            <div className="col-span-1"></div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-gray-100">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <div key={task.id} className="grid grid-cols-12 gap-4 px-6 py-6 hover:bg-gray-50 transition-colors items-center">
                  
                  {/* 1. Task Name */}
                  <div className="col-span-4 text-gray-900 font-semibold text-sm">
                      {task.title}
                  </div>

                  {/* 2. Job Title */}
                  <div className="col-span-3 text-gray-500 text-sm">
                      {jobTitle}
                  </div>

                  {/* 3. Due Date (UPDATED LOGIC) */}
                  <div className="col-span-2 text-gray-500 text-sm">
                      {getDueDate(task)}
                  </div>

                  {/* 4. Status Badge */}
                  <div className="col-span-2">
                    <span className={`inline-flex px-4 py-1 rounded-full text-xs font-semibold ${getStatusStyles(task.status)}`}>
                      {formatStatusText(task.status)}
                    </span>
                  </div>

                  {/* 5. Submit Action */}
                  <div className="col-span-1 text-right">
                    {task.status !== 'completed' && (
                        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                        Submit
                        </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500 text-sm">
                No tasks found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}