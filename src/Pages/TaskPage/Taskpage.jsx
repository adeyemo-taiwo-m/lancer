import React, { useState, useEffect } from 'react';
import { FileText, Upload, Clock, CheckCircle, AlertCircle, Loader, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';
import { extractProjectsFromResponses, extractProjectItems } from '../../utils/api/projectAdapters';

// Main component for the Platform Task.
// Manages task flow from initiation to submission.
const PlatformTask = ({ projectId: propProjectId = null }) => {
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  const [resolvedProjectId, setResolvedProjectId] = useState(propProjectId);
  const [resolvedTaskId, setResolvedTaskId] = useState(null);
  
  // State variables to manage the component's UI and data
  const [taskState, setTaskState] = useState('initial'); // initial, loading, started, submitting, submitted, error
  const [taskData, setTaskData] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [error, setError] = useState(null);

  // Timer effect to count down the remaining time
  useEffect(() => {
    if (taskState !== 'started' || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [taskState, timeRemaining]);

  // Helper function to format seconds into a readable time string
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Function to navigate to dashboard
  const goToDashboard = () => {
    navigate('/freelancer-dashboard');
  };

  // API call to start the task (initiation stage)
  const startTask = async () => {
    setTaskState('loading');
    setError(null);

    try {
      const start_time = new Date().toISOString();
      setStartTime(start_time);

      const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      console.log('Token:', token ? `${token.slice(0, 10)}...${token.slice(-10)}` : 'NO_TOKEN');
      
      if (!token) {
        throw new Error('No token found. Please log in again.');
      }

      // Decode JWT for debugging
      let user_id = null;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('Token payload:', {
          exp: payload.exp ? new Date(payload.exp * 1000).toISOString() : 'No expiry',
          iss: payload.iss || 'No issuer',
          sub: payload.sub || 'No subject',
          scope: payload.scope || 'No scope'
        });
        user_id = payload.sub || payload.user_id;
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          throw new Error('Token is expired. Please log in again.');
        }
      } catch (e) {
        console.error('Failed to decode token:', e.message);
      }

      const API_URL = import.meta.env.VITE_API_URL;
      console.log('API_URL:', API_URL);

      let projectId =
        resolvedProjectId ||
        propProjectId ||
        sessionStorage.getItem('JOB_ID') ||
        sessionStorage.getItem('PROJECT_ID');
      if (!projectId) {
        const summaryRes = await axiosPrivate.get('projects/summary_cards');
        const projects = extractProjectsFromResponses(summaryRes?.data, null);
        projectId = projects[0]?.id ?? null;
      }
      if (!projectId) {
        throw new Error('No active project found to start a task.');
      }
      setResolvedProjectId(projectId);

      const itemsRes = await axiosPrivate.get(`projects/${projectId}/items`);
      const { tasks } = extractProjectItems(itemsRes?.data);
      const targetTask =
        tasks.find((t) => !['completed', 'archived'].includes(String(t?.status || '').toLowerCase())) ||
        tasks[0];

      if (targetTask?.id) {
        setResolvedTaskId(targetTask.id);
        const formData = new FormData();
        formData.append('item_type', 'task');
        formData.append('item_id', String(targetTask.id));
        formData.append('status', 'in-progress');
        await axiosPrivate.put(`projects/${projectId}/items`, formData);
      }

      const completionMinutes = Number(targetTask?.completion_time) || 60;
      setTaskData({
        instruction:
          targetTask?.description ||
          targetTask?.title ||
          'Complete the assigned task and upload your deliverable.',
        completion_time: completionMinutes,
      });
      setTimeRemaining(completionMinutes * 60);
      setTaskState('started');
    } catch (err) {
      console.error('Error starting task:', err);
      setError(err.message || 'Failed to start task. Please try again.');
      setTaskState('error');
    }
  };

  // API call to submit the task (submission stage)
  const submitTask = async () => {
    // Basic validation
    if (!uploadedFile) {
      setError('Please upload a file to submit.');
      return;
    }

    setTaskState('submitting');
    setError(null);

    try {
      const submission_time = new Date().toISOString();
      const elapsed_time = Math.floor(((taskData.completion_time * 60) - timeRemaining) / 60);

      const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No token found. Please log in again.');
      }

      const projectId =
        resolvedProjectId ||
        propProjectId ||
        sessionStorage.getItem('JOB_ID') ||
        sessionStorage.getItem('PROJECT_ID');
      if (!projectId) {
        throw new Error('No active project found for submission.');
      }

      const formData = new FormData();
      formData.append('item_type', 'entry');
      if (resolvedTaskId) {
        formData.append('task_id', String(resolvedTaskId));
      }
      formData.append('title', uploadedFile.name);
      formData.append('description', `Work submission (${elapsed_time} min elapsed)`);
      formData.append('file', uploadedFile, uploadedFile.name);

      const response = await axiosPrivate.post(`projects/${projectId}/items`, formData);
      const result = response?.data || {};

      setSubmissionResult({
        message: result.message || 'Submission received',
        review: result.review,
        elapsed_time,
      });
      setTaskState('submitted');
    } catch (err) {
      console.error('Error submitting task:', err);
      setError(err.message || 'Failed to submit task. Please try again.');
      setTaskState('started');
    }
  };

  // Handler for file input change
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadedFile(file);
      setError(null);
    }
  };

  // Handler for drag-and-drop file
  const handleDragOver = (event) => {
    event.preventDefault();
  };

  // Handler for file drop
  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadedFile(file);
      setError(null);
    }
  };

  // Function to clear the uploaded file
  const removeFile = () => {
    setUploadedFile(null);
  };

  // UI rendering based on taskState
  // Success screen
  if (taskState === 'submitted') {
    return (
      <div className="w-full basic-font min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col items-center justify-center">
        <div className="text-center space-y-6 max-w-2xl px-4">
          <div className="flex justify-center">
            <div className="bg-green-100 rounded-full p-6">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
          </div>
          <div className="space-y-4">
            <h1 className="text-2xl font-semibold text-gray-900">
              Task Submitted Successfully!
            </h1>
            <p className="text-gray-600">
              {submissionResult?.message || 'Your task has been submitted for review.'}
            </p>
            <p className="text-gray-600">
              Completed in {submissionResult?.elapsed_time} minutes
            </p>
            {submissionResult?.review && (
              <div className="mt-6 p-6 bg-blue-50 rounded-lg text-left max-w-md mx-auto">
                <h3 className="text-lg font-medium text-blue-900 mb-3">Review Feedback</h3>
                <p className="text-blue-800 whitespace-pre-wrap">
                  {submissionResult.review}
                </p>
              </div>
            )}
            <div className="mt-8">
              <button
                onClick={goToDashboard}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2 mx-auto"
              >
                <span>Continue to Dashboard</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error screen
  if (taskState === 'error') {
    return (
      <div className="w-full min-h-screen basic-font bg-gradient-to-b from-red-50 to-white flex flex-col items-center justify-center">
        <div className="text-center space-y-6 max-w-md">
          <div className="flex justify-center">
            <div className="bg-red-100 rounded-full p-6">
              <AlertCircle className="w-16 h-16 text-red-600" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl font-semibold text-gray-900">
              Something went wrong
            </h1>
            <p className="text-gray-600">{error}</p>
            <button
              onClick={() => setTaskState('initial')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading screen
  if (taskState === 'loading') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center">
        <div className="text-center space-y-6">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto" />
          <h2 className="text-xl font-semibold text-gray-800">
            Loading your task...
          </h2>
        </div>
      </div>
    );
  }

  // Initial screen - Ready to begin
  if (taskState === 'initial') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b new-font from-blue-50 to-white flex flex-col items-center justify-center">
        <div className='w-full max-w-6xl flex flex-col rounded-xl overflow-hidden shadow-xl'>
          <div className="bg-blue-600 text-white px-8 py-6">
            <h1 className="text-2xl font-semibold">Platform Interview Task</h1>
            <p className="text-blue-100 mt-1">Complete this task to demonstrate your skills</p>
          </div>
        
          <div className="flex flex-col items-center justify-center px-8 py-20">
            <div className="bg-blue-100 rounded-full p-8 mb-8">
              <FileText className="w-12 h-12 text-blue-600" />
            </div>
          
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
              Ready to begin your platform task?
            </h2>
          
            <p className="text-gray-600 text-center max-w-md mb-8 leading-relaxed">
              When you click "Start Task", you'll receive your task instructions and a timer will begin. You'll have a limited time to complete and submit your work.
            </p>
          
            <button
              onClick={startTask}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              Start Task
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Task in progress screen
  return (
    <div className="w-full min-h-screen new-font bg-gradient-to-b from-blue-50 to-white flex flex-col justify-center items-center basic-font">
      <div className='w-full max-w-6xl flex flex-col rounded-xl overflow-hidden shadow-xl'>
        <div className="bg-blue-600 text-white px-8 py-6">
          <h1 className="text-2xl font-semibold">Platform Interview Task</h1>
          <p className="text-blue-100 mt-1">Complete this task to demonstrate your skills</p>
        </div>
      
        <div className="max-w-4xl mx-auto px-8 py-8">
          {/* Timer and task info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Task Instructions</h2>
              <div className={`flex items-center font-medium ${
                timeRemaining <= 300 ? 'text-red-600' : 'text-blue-600'
              }`}>
                <Clock className="w-5 h-5 mr-2" />
                {formatTime(timeRemaining)}
              </div>
            </div>
          
            <div className="space-y-4 text-gray-700">
              <div className="whitespace-pre-wrap">
                {taskData?.instruction || 'Loading task instructions...'}
              </div>
            
              <div>
                <strong>Time limit:</strong> {taskData?.completion_time} minutes
              </div>
            </div>
          </div>
        
          {/* File upload section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-6">Submit Your Work</h3>
          
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-600 transition-colors duration-200"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {uploadedFile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center space-x-3">
                    <FileText className="w-8 h-8 text-blue-600" />
                    <div className="text-left">
                      <div className="font-medium text-gray-800">{uploadedFile.name}</div>
                      <div className="text-sm text-gray-500">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Change file
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                  <div>
                    <p className="text-gray-600 mb-2">Drag and drop your file here, or</p>
                    <label className="text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
                      browse to upload
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileUpload}
                        accept=".pdf,.png,.jpg,.jpeg,.zip,.html,.css,.js,.txt,.docx"
                      />
                    </label>
                  </div>
                  <p className="text-sm text-gray-500">
                    Supports: PDF, PNG, JPG, ZIP, HTML, CSS, JS, TXT, DOCX files up to 10MB
                  </p>
                </div>
              )}
            </div>
          
            <div className="mt-8 flex justify-end">
              <button
                onClick={submitTask}
                disabled={!uploadedFile || taskState === 'submitting'}
                className={`px-8 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2 ${
                  uploadedFile && taskState !== 'submitting'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {taskState === 'submitting' && (
                  <Loader className="w-4 h-4 animate-spin" />
                )}
                <span>
                  {taskState === 'submitting' ? 'Submitting...' : 'Submit Task'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformTask;