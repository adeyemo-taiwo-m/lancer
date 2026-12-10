import React, { useState, useEffect, useRef, useContext } from 'react';
import { Send, Users, Phone, Video, MoreVertical, RefreshCw, File, Hash, CircleArrowDown } from 'lucide-react';
import {initializeSocket} from '../../../Components/socket';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { useSearchParams } from 'react-router-dom';
import useChatJoined from '../../../hooks/useChatJoined';
import { useDispatch } from 'react-redux';
import { onMessageSend } from '../../../store/slices/messengerSlice';
import FilePicker from '../../../utils/components/filePicker';
import { PickerContext } from '../../../utils/contexts/pickerContext';
import {
  createClientMessageId,
  mergeIncomingMessage
} from '../../../utils/chat/messageIdentity';

import { extractProjectsFromResponses } from '../../../utils/api/projectAdapters';

const GroupChat = ({ userId, projectId, clientId, conversationRecipientId = null, className = '', picker }) => {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [projectData, setProjectData] = useState(null);
  const [error, setError] = useState(null);
  const [groupId, setGroupId] = useState('');
  const messagesEndRef = useRef(null);
  const recipientId =
    conversationRecipientId ||
    projectData?.group_chat ||
    (projectId && clientId ? `group_chat_${projectId}_${clientId}` : null);
  const { responseData: profileResponse } = useAxiosGetRequest('profile_setup');
  const { responseData: projectResponse } = useAxiosGetRequest('projects/summary_cards');
  const groupMessageUrl = recipientId
    ? `message/${encodeURIComponent(recipientId)}?group=true&window_days=30${
        projectId ? `&project_id=${encodeURIComponent(projectId)}` : ''
      }`
    : null;
  const { responseData: groupMessgeResponse } = useAxiosGetRequest(groupMessageUrl);
  const {userJoined} = useChatJoined(recipientId);
  const dispatch = useDispatch();
  const currentFile = useContext(PickerContext);
  const {selectedFile, onFileReset} = currentFile;
 


  const groupChatTag = projectData?.group_chat || null;

  // Calculate stats
  const activeJobs = projectData?.jobs?.filter(job => job.status === 'active') || [];
  const employedWorkers = new Set();
  activeJobs.forEach(job => {
    job.employed_worker_info?.forEach(worker => employedWorkers.add(worker.id));
  });

  // Build user map from project data
  const buildUserMap = (project, senderProfileData) => {
    const map = new Map();
    
    // Add sender's profile (the logged-in user)
    if (senderProfileData) {
      map.set(String(senderProfileData.id), {
        id: senderProfileData.id,
        username: senderProfileData.username || `${senderProfileData.firstname}${senderProfileData.lastname}`,
        firstname: senderProfileData.firstname,
        lastname: senderProfileData.lastname,
        initials: getInitials(senderProfileData.firstname, senderProfileData.lastname),
        skill: senderProfileData.skill,
        email: senderProfileData.email
      });
    }
    
    // Add all employed workers from all jobs
    project?.jobs?.forEach(job => {
      job.employed_worker_info?.forEach(worker => {
        if (!map.has(String(worker.id))) {
          map.set(String(worker.id), {
            id: worker.id,
            username: worker.username,
            firstname: worker.firstname,
            lastname: worker.lastname,
            initials: getInitials(worker.firstname, worker.lastname),
            skill: worker.skill
          });
        }
      });
    });
    return map;
  };

  // Get initials from name
  const getInitials = (firstname, lastname) => {
    const first = firstname?.charAt(0)?.toUpperCase() || '';
    const last = lastname?.charAt(0)?.toUpperCase() || '';
    return first + last || '??';
  };

  // Get user info from map
  const getUserInfo = (profile, senderId) => {
    const username = profile?.split(' ');
    const firstname = username[0]?.charAt(0);
    // Fallback for unknown users
    return {
      id: senderId,
      username: `${username[0]} ${username[1]}`,
      initials: firstname
    };
  };

  const handleFileDownLoad =(fileName, fileUrl)=>{
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Get avatar color based on user ID
  const getAvatarColor = (senderId) => {
    const colors = [
      'bg-blue-400',
      'bg-purple-400', 
      'bg-pink-400',
      'bg-indigo-400',
      'bg-cyan-400',
      'bg-violet-400',
      'bg-rose-400',
      'bg-fuchsia-400'
    ];
    const index = parseInt(senderId) % colors.length;
    return colors[index];
  };


  useEffect(() => {
    if (!projectId || (!clientId && !conversationRecipientId && !projectData?.group_chat)) {
      setError('Missing project or channel ID');
      return;
    }
    setError(null);

    const incomingHistory = Array.isArray(groupMessgeResponse?.messages)
      ? groupMessgeResponse.messages
      : Array.isArray(groupMessgeResponse?.message_history)
      ? groupMessgeResponse.message_history
      : [];
    setMessages((prev) => {
      if (prev?.length > 0 && incomingHistory.length === 0) return prev;
      return incomingHistory;
    });
    const matchedProject =
      extractProjectsFromResponses(projectResponse, null).find(
        (p) => String(p?.id ?? p?.project_id) === String(projectId)
      ) || null;
    if (matchedProject) {
      setProjectData(matchedProject);
      if (matchedProject.group_chat) {
        setGroupId(matchedProject.group_chat);
      }
    }

    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
  }, [profileResponse, projectResponse, groupMessgeResponse, projectId, clientId, conversationRecipientId, projectData?.group_chat]);

  useEffect(() => {
    const socket = initializeSocket();
    if (!socket) return;

    const handleNewMessage = (data) => {
      setMessages(prev => mergeIncomingMessage(prev, data));
    };
  

    const handleNotification = (data) => {
      if (data.type === 'group_chat_created' && String(data.message?.project_id) === String(projectId)) {
        setTimeout(() => {
          // fetchProjectData();
          // fetchMessages();
        }, 1000);
      }
    };

    const handleStatusUpdate = (data) => {
      if (data.update && (data.update.includes('job_activated') || data.update.includes('worker_hired'))) {
        setTimeout(() => {
          // fetchProjectData(); // This will rebuild the user map with new workers
        }, 1000);
      }
    };

  
    socket.on('new_message', handleNewMessage);
    socket.on('notification', handleNotification);
    socket.on('status_update', handleStatusUpdate);

    return () => {

      socket.off('new_message', handleNewMessage);
      socket.off('notification', handleNotification);
      socket.off('status_update', handleStatusUpdate);
    };
  }, [initializeSocket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if ((!recipientId && !selectedFile )|| !userJoined ) return;
    const file = [selectedFile?.name, selectedFile];
    const message = {
      message_content: (selectedFile && !messageInput) ? null : messageInput.trim(),
      own_id: userId,
      recipient_id: recipientId,
      type: 'human',
      file_packet: selectedFile ? file : [],
      sender_id: userId,
      sender_name: 'You',
      client_message_id: createClientMessageId(),
      timestamp: new Date().toISOString(),
      isPending: true
    }

    setMessages(prev => [...prev, message]);
    dispatch(onMessageSend(message));
    onFileReset();
    setMessageInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateHeader = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    
    if (dateOnly.getTime() === todayOnly.getTime()) {
      return 'Today';
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };

  const groupMessagesByDate = (m) => {
    const grouped = {};
    m?.forEach(msg => {
      const dateKey = new Date(msg.timestamp).toDateString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(msg);
    });
    
    return grouped;
  };

  if (!projectData) {
    return (
      <div className={`flex flex-col h-screen bg-white ${className}`}>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading chat...</p>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className={`flex flex-col h-full bg-white ${className}`}>
      {/* Header - Matching Figma Design */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
            <Hash size={20} className="text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            General
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              // fetchProjectData();
              // fetchMessages();
            }}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Phone size={20} />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Video size={20} />
          </button>
          <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {error && (
        <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-sm text-red-800 flex-shrink-0">
          {error}
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-gray-50">
        {!groupId? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-20 h-20 bg-blue-50 rounded-full mb-6 flex items-center justify-center">
              <Users size={32} className="text-blue-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">Group Chat Not Active</h3>
            <p className="text-gray-500 max-w-md mb-4">
              Activate jobs and onboard freelancers to enable group chat.
            </p>
            <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl text-left shadow-sm">
              <h4 className="font-semibold text-gray-900 mb-4">Current Status</h4>
              
              {/* Active Jobs */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Active Jobs ({activeJobs.length}):</p>
                {activeJobs.length > 0 ? (
                  <div className="space-y-2">
                    {activeJobs.map((job) => (
                      <div key={job.id} className="bg-blue-50 border border-blue-200 rounded p-3">
                        <p className="text-sm font-medium text-blue-900">
                          Job #{job.id}: {job.title}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          {job.metrics}
                        </p>
                        {job.employed_worker_info && job.employed_worker_info.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-blue-200">
                            <p className="text-xs text-blue-600 mb-1">Assigned Workers:</p>
                            {job.employed_worker_info.map((worker) => (
                              <div key={worker.id} className="text-xs text-blue-800 ml-2">
                                • {worker.firstname} {worker.lastname} (@{worker.username}) - ID: {worker.id}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No active jobs</p>
                )}
              </div>

              {/* Team Members Summary */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Team Members ({employedWorkers.size}):
                </p>
                {employedWorkers.size > 0 ? (
                  <div className="bg-green-50 border border-green-200 rounded p-3">
                    {Array.from(employedWorkers).map((workerId) => {
                      let workerInfo = null;
                      activeJobs.forEach(job => {
                        const found = job.employed_worker_info?.find(w => w.id === workerId);
                        if (found) workerInfo = found;
                      });
                      
                      return workerInfo ? (
                        <div key={workerId} className="text-sm text-green-800 mb-1">
                          • {workerInfo.firstname} {workerInfo.lastname} ({workerInfo.skill}) - ID: {workerInfo.id}
                        </div>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No team members yet</p>
                )}
              </div>

              {/* Room Info */}
              <div className="pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  <strong>Room:</strong> <code className="bg-gray-100 px-2 py-1 rounded">{recipientId}</code>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  <strong>Group Chat Status:</strong> {groupChatTag || 'Not created'}
                </p>
              </div>
            </div>
          </div>
        ) :  messages?.message_history?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
              <Users size={28} className="text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No messages yet</p>
            <p className="text-gray-400 text-xs mt-1">Start the conversation with your team</p>
          </div>
        ) : (
          (() => {
            const groupedMessages = groupMessagesByDate(messages);
            const dateKeys = Object.keys(groupedMessages).sort((a, b) => 
              new Date(a).getTime() - new Date(b).getTime()
            );
            
            return dateKeys.map((dateKey) => (
             
              <div key={dateKey} className="space-y-4">
                {/* Date Header */}
                <div className="flex items-center justify-center my-6">
                  <div className="bg-white px-4 py-1 rounded-full shadow-sm border border-gray-200">
                    <span className="text-xs text-gray-500 font-medium">
                      {formatDateHeader(new Date(dateKey))}
                    </span>
                  </div>
                </div>
                {/* Messages for this date */}
                {groupedMessages[dateKey].map((msg, index) => {
                  const isFromUser = String(msg.sender_id) === String(userId);
                  const userInfo = getUserInfo(msg.sender_name, msg.sender_id);
                  const avatarColor = getAvatarColor(msg.sender_id);
                  return (
                    <div key={index} className={`flex ${isFromUser ? 'justify-end' : 'justify-start'} items-start gap-3`}>
                      {!isFromUser && (
                        <div className={`w-10 h-10 ${avatarColor} rounded-full flex items-center justify-center flex-shrink-0 shadow-sm`}>
                          <span className="text-white text-xs font-semibold">
                            {userInfo.initials}
                          </span>
                        </div>
                      )}
                      
                      <div className={`flex flex-col max-w-md ${isFromUser ? 'items-end' : 'items-start'}`}>
                        {!isFromUser && (
                          <p className="text-xs text-gray-600 font-medium mb-1.5 px-1">
                            {userInfo.firstname} {userInfo.lastname}
                          </p>
                        )}
                        {(msg?.message_content?.trim() !== null && (!msg?.file_data )) && <div
                         className={`px-4 py-2.5 rounded-2xl
                          text-sm leading-relaxed shadow-sm ${
                          isFromUser
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-900 border border-gray-200'
                        }`}>
                          
                          {msg.message_content}
                         
                        </div>}
                        { msg?.file_data && <div 
                          className={`px-4 py-2.5 rounded-2xl text-sm 
                            flex items-center gap-4 justify-between
                            px-2 py-4
                            leading-relaxed shadow-sm ${
                          isFromUser
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-900 border border-gray-200'
                        }`}>
                          <div><File size={18} className={`ml-0.5 ${isFromUser ? 'text-white' : 'text-black'}`} /></div>
                          <div>
                            {msg?.file_data[0]?.file_name}
                          </div>
                          {!isFromUser && <div className="cursor-pointer"
                            onClick={()=>handleFileDownLoad(msg?.file_data[0].file_name, msg?.file_data[0].file_url)}
                          >
                            <CircleArrowDown size={18} className={`ml-0.5 ${isFromUser ? 'text-white' : 'text-black'}`} /></div>}
                        </div>}

                        {((msg?.file_data || msg.file_packet ) && msg?.message_content) && <div className='flex flex-col gap-4'>
                          <div className='flex justify-between items-center gap-4'>
                            <div><File size={18} className= {` ml-0.5 ${isFromUser ? 'text-white' : 'text-black'}`} /></div>
                            <div>{msg?.file_data[0]?.file_name}</div>
                              { (msg.sender_tag === 'sender_b') && <div className='cursor-pointer' 
                              onClick={()=> handleFileDownLoad(msg?.file_data[0]?.file_name, msg?.file_data[0]?.file_url)}>
                              <CircleArrowDown size={18} className= {` ml-0.5 ${isFromUser ? 'text-white' : 'text-black'}`}
                            /></div>}
                          </div>

                          <p className="text-sm leading-relaxed">{msg?.message_content}</p>
                        </div> }
                        
                        <span className={`text-xs mt-1 px-1 ${isFromUser ? 'text-gray-500' : 'text-gray-400'}`}>
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                      
                      {isFromUser && (
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                          <span className="text-white text-xs font-semibold">
                            {userInfo.initials}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ));
          })()
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Area */}
      <div className="px-6 py-4 border-t border-gray-200 bg-white flex-shrink-0">
        {groupId ? (
          <div className="flex items-center gap-2 relative">
            <div className='absolute'>
              <FilePicker disabled={!userJoined} picker={picker} />
            </div>
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2.5 ml-[30px] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm placeholder-gray-400 bg-gray-50"
              disabled={!userJoined}
            />
            
            <button
              onClick={handleSendMessage}
              disabled={((!messageInput.trim() && !selectedFile) || !userJoined )}
              className={`p-2.5 rounded-lg transition-all flex-shrink-0 ${
                ((messageInput.trim() && userJoined) || selectedFile)
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
        ) : (
          <div className="text-center py-3">
            <p className="text-gray-500 text-sm">
              Chat will be available once the group is active.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupChat;
