import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import {
  Plus,
  Search,
  Hash,
  User,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import useGetAuth from '../../../utils/useGetAuth';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { PickerContext } from '../../../utils/contexts/pickerContext';
import useFilePicker from '../../../hooks/useFilePicker';
import { extractProjectTeams } from '../../../utils/api/projectAdapters';
import { getInitials } from '../../../utils/analytics/metrics';

// Lazy load chat components
const GroupChat = lazy(() => import('./GroupChatMessage'));
const ProjectManager = lazy(() => import('./ProjectManager'));
const DirectMessageChat = lazy(() => import('./DirectMessageChat'));

const MessagesComponent = ({ project }) => {
  const { id: routeId } = useParams();
  const projectId = project?.id ?? project?.project_id ?? routeId ?? sessionStorage.getItem('PROJECT_ID');

  const [activeTab, setActiveTab] = useState('all');
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const getAuth = useGetAuth();
  const { user_id } = getAuth();
  const pickerOption = useFilePicker();
  const groupPicker = useFilePicker();
  const pmPicker = useFilePicker();

  const { responseData: chatListResponse } = useAxiosGetRequest(
    projectId ? `chat?scope=project&project_id=${encodeURIComponent(projectId)}` : null
  );
  const { responseData: teamsResponse } = useAxiosGetRequest(
    projectId ? `projects/${projectId}/teams` : null
  );

  const conversations = useMemo(() => {
    const channelList = [];
    const seenChannelIds = new Set();

    const backendConvs = Array.isArray(chatListResponse?.conversations)
      ? chatListResponse.conversations
      : [];

    backendConvs.forEach((conv, idx) => {
      if (!conv || typeof conv !== 'object') return;
      const recipientId =
        conv.recipient_id ??
        conv.conversation_id ??
        conv.channel_id ??
        conv.room_id ??
        conv.id ??
        null;
      const rawType = String(conv.chat_type || conv.type || '').toLowerCase();
      const isPm =
        rawType === 'project_manager' ||
        rawType === 'ai' ||
        String(recipientId || '').startsWith('project_manager_');
      const isGroup =
        !isPm &&
        (conv.is_group === true ||
          rawType === 'group' ||
          rawType === 'channel' ||
          rawType === 'team' ||
          rawType === 'project' ||
          String(recipientId || '').startsWith('group_chat_'));

      if (!isPm && !isGroup) return;
      const key = String(recipientId ?? conv.name ?? idx);
      if (seenChannelIds.has(key)) return;
      seenChannelIds.add(key);

      channelList.push({
        id: key,
        recipientId,
        type: 'channel',
        name:
          conv.name ||
          conv.title ||
          conv.channel_name ||
          (isPm ? 'Project Manager AI' : 'Project Channel'),
        icon: '#',
        isGroupChat: isGroup,
        isProjectManager: isPm,
        lastMessage:
          conv.last_message?.message_content ||
          conv.last_message ||
          conv.preview ||
          (isPm ? 'AI project assistant' : 'Team collaboration space'),
        timestamp: conv.updated_at || conv.last_message_at || '',
        unreadCount: Number(conv.unread_count ?? conv.unread ?? 0) || 0,
      });
    });

    const hasGroupChannel = channelList.some((c) => c.isGroupChat);
    const hasPmChannel = channelList.some((c) => c.isProjectManager);

    if (!hasGroupChannel && projectId) {
      channelList.unshift({
        id: project?.group_chat || 'general',
        recipientId: project?.group_chat || null,
        type: 'channel',
        name: 'General',
        icon: '#',
        isGroupChat: true,
        isProjectManager: false,
        lastMessage: 'Team collaboration space...',
        timestamp: '',
        unreadCount: 0,
      });
    }

    if (!hasPmChannel && projectId) {
      channelList.push({
        id: 'project-manager-ai',
        recipientId: `project_manager_${projectId}`,
        type: 'channel',
        name: 'Project Manager AI',
        icon: '#',
        isGroupChat: false,
        isProjectManager: true,
        lastMessage: 'Ask the Project Manager AI for updates',
        timestamp: '',
        unreadCount: 0,
      });
    }

    const workers = [];
    const seenWorkerIds = new Set();

    const addWorker = (worker, isPotential = false) => {
      if (!worker || typeof worker !== 'object') return;
      const wid = worker.user_id ?? worker.id;
      if (wid === undefined || wid === null) return;
      if (user_id !== undefined && user_id !== null && String(wid) === String(user_id)) {
        return;
      }
      if (seenWorkerIds.has(String(wid))) return;
      seenWorkerIds.add(String(wid));

      const fullName =
        `${worker.firstname || ''} ${worker.lastname || worker.surname || ''}`.trim() ||
        worker.full_name ||
        worker.name ||
        worker.email ||
        `Member ${wid}`;
      const avatar = getInitials(worker.firstname, worker.lastname || worker.surname, fullName);

      workers.push({
        id: wid,
        type: 'direct',
        name: fullName,
        avatar,
        isGroupChat: false,
        isProjectManager: false,
        recipientName: fullName,
        isPotentialHire: isPotential,
        lastMessage: isPotential
          ? `Candidate${worker.skill ? ` · ${worker.skill}` : ''}`
          : worker.employee_role || worker.role || worker.team_name || 'Direct message',
        timestamp: '',
        unreadCount: 0,
      });
    };

    const teamExtract = teamsResponse
      ? extractProjectTeams(teamsResponse)
      : { members: [], potentialHires: [], teams: [] };

    teamExtract.members.forEach((m) => addWorker(m, false));
    teamExtract.potentialHires.forEach((h) => addWorker(h, true));

    const projectMembers = Array.isArray(project?.members) ? project.members : [];
    projectMembers.forEach((m) => addWorker(m, false));

    const projectTeams = Array.isArray(project?.teams)
      ? project.teams
      : Array.isArray(project?.jobs)
      ? project.jobs
      : [];
    projectTeams.forEach((job) => {
      (job?.employed_worker_info || []).forEach((w) => addWorker(w, false));
      (job?.workers || []).forEach((w) => addWorker(w, false));
      (job?.members || []).forEach((w) => addWorker(w, false));
      if (job?.team_lead_profile) addWorker(job.team_lead_profile, false);
      if (job?.team_lead) addWorker(job.team_lead, false);
      (job?.potential_hire_info || []).forEach((w) => addWorker(w, true));
    });

    backendConvs.forEach((conv) => {
      if (!conv || typeof conv !== 'object') return;
      const rawType = String(conv.chat_type || conv.type || '').toLowerCase();
      const rid = conv.recipient_id ?? conv.peer_id ?? conv.user_id ?? conv.id;
      if (
        conv.is_group ||
        rawType === 'group' ||
        rawType === 'channel' ||
        rawType === 'project_manager' ||
        rawType === 'ai' ||
        !rid ||
        String(rid).startsWith('group_chat_') ||
        String(rid).startsWith('project_manager_')
      ) {
        return;
      }
      if (user_id !== undefined && user_id !== null && String(rid) === String(user_id)) {
        return;
      }
      if (seenWorkerIds.has(String(rid))) return;
      seenWorkerIds.add(String(rid));
      const name = conv.name || conv.recipient_name || conv.title || `Member ${rid}`;
      workers.push({
        id: rid,
        type: 'direct',
        name,
        avatar: getInitials('', '', name),
        isGroupChat: false,
        isProjectManager: false,
        recipientName: name,
        isPotentialHire: false,
        lastMessage: conv.last_message?.message_content || conv.last_message || 'Direct message',
        timestamp: conv.updated_at || '',
        unreadCount: Number(conv.unread_count ?? conv.unread ?? 0) || 0,
      });
    });

    return [...channelList, ...workers];
  }, [chatListResponse, teamsResponse, project, projectId, user_id]);

  useEffect(() => {
    if (conversations.length === 0) return;
    setSelectedConversation((prev) => {
      if (prev && conversations.some((c) => String(c.id) === String(prev.id))) {
        return prev;
      }
      return conversations[0];
    });
  }, [conversations]);

  const filteredConversations = conversations.filter((conv) => {
    if (activeTab === 'channels' && conv.type !== 'channel') return false;
    if (activeTab === 'direct' && conv.type !== 'direct') return false;
    if (searchQuery) {
      return conv.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  if (!projectId) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">No project data provided</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-5">
      <div className="bg-white rounded-xl shadow-sm overflow-y-scroll" style={{ height: '600px' }}>
        <div className="flex h-full">
          {/* Left Sidebar */}
          <div className="w-80 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Team Messages</h2>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Plus size={20} className="text-gray-600" />
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search conversation"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-200">
              {['all', 'channels', 'direct'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors text-left ${
                    selectedConversation?.id === conv.id ? 'bg-blue-50' : ''
                  }`}
                >
                  {conv.type === 'channel' ? (
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Hash size={20} className="text-purple-600" />
                    </div>
                  ) : (
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 ${
                            conv.isPotentialHire ? 'bg-yellow-500' : 'bg-gradient-to-br from-blue-400 to-purple-500'
                        }`}>
                            {conv.avatar || <User size={20} />}
                        </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {conv.name}
                        {conv.isPotentialHire && (
                            <span className="ml-2 px-2 py-0.5 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">
                                Potential
                            </span>
                        )}
                      </p>
                      <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                        {conv.timestamp}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-600 truncate">
                        {conv.lastMessage}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="ml-2 w-5 h-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Side - Chat Area */}
          {selectedConversation ? (
            selectedConversation.isGroupChat ? (
              // Group Chat Component (Project Chat)
              <div className="flex-1 flex flex-col">
                  <Suspense fallback=''>
                    <PickerContext.Provider value={groupPicker}>
                      <GroupChat
                        userId={user_id}
                        projectId={projectId}
                        clientId={project?.client_id ?? project?.lead_id ?? project?.owner_id ?? user_id}
                        conversationRecipientId={selectedConversation.recipientId}
                        className="h-full"
                        chatOptionType={'client'}
                        picker={groupPicker}
                      />
                    </PickerContext.Provider>
                  </Suspense>
                </div>
              ) : selectedConversation.isProjectManager ? (
                <div className="flex-1 flex flex-col">
                  <Suspense fallback=''>
                    <PickerContext.Provider value={pmPicker}>
                      <ProjectManager
                        userId={user_id}
                        projectId={selectedConversation.recipientId || `project_manager_${String(projectId)}`}
                        clientId={project?.client_id ?? project?.lead_id ?? project?.owner_id ?? user_id}
                        chat_type="project_manager"
                        assistantName="Project Manager AI"
                        assistantAvatar="PM"
                        className="h-full"
                        picker={pmPicker}
                      />
                    </PickerContext.Provider>
                  </Suspense>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <Suspense fallback={
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading direct chat with {selectedConversation.name}...</p>
                      </div>
                    </div>
                  }>
                    <PickerContext.Provider value={pickerOption}>
                      <DirectMessageChat
                        ownId={user_id}
                        recipientId={selectedConversation.id}
                        recipientName={selectedConversation.recipientName}
                        chatType="human"
                        className="h-full"
                        picker={pickerOption}
                      />
                    </PickerContext.Provider>
                  </Suspense>
                </div>
              )
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <p className="text-gray-500">Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesComponent;