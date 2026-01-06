// ==========================================
// FIXED: AISidebarChat Component (Redux Integrated)
// ==========================================
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux'; // <--- NEW IMPORT
import { Send, Paperclip, Loader2, CheckCircle, Bot, X, FileText } from 'lucide-react';
import  { socket,sendFileToUser, setupFileTransferHandlers, removeFileTransferHandlers } from '../../../Components/socket';
import TextareaAutosize from 'react-textarea-autosize';
import { useChatSocket } from '../../../hooks/useChatSocket';
import { MessageProcessor } from '../../../utils/chat/messageProcessor';
import { StatusManager } from '../../../utils/chat/statusManager';
import { ASSISTANT_ID } from '../../../utils/chat/chatConstant';

const AISidebarChat = ({
  assistantName = 'Client Assistant',
  onActionClick,
  onClose,
  className = ''
}) => {
  // 1. GET REDUX STATE (Single Source of Truth)
  // We ignore the hook's status and trust Redux instead
  const { isConnected: isSocketConnected, hasJoinedRoom } = useSelector((state) => state.socket);
  const authUserId = useSelector((state) => state.user?.auth?.user_id);

  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isLoadingChat, setIsLoadingChat] = useState(true);
  const [socketError, setSocketError] = useState('');
  const [userName, setSenderName] = useState('You');
  const [userAvatar, setUserAvatar] = useState('U');
  const [uploadingFiles, setUploadingFiles] = useState(false);

  // Initialize userId from Redux if available, otherwise fallback to localStorage
  const [userId, setUserId] = useState(() => authUserId || localStorage.getItem('user_id'));

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageProcessorRef = useRef(null);

  // Sync userId if Redux updates (e.g., login happens after mount)
  useEffect(() => {
    if (authUserId) {
        setUserId(authUserId);
    }
  }, [authUserId]);

  // Initialize MessageProcessor
  useEffect(() => {
    if (userId) {
      messageProcessorRef.current = new MessageProcessor(userId, assistantName, userName);
    }
  }, [assistantName, userName, userId]);

  // Handle file received callback
  const handleFileReceived = useCallback((fileData) => {
    console.log('📥 File received in chat:', fileData);

    if (messageProcessorRef.current) {
      const fileMessage = messageProcessorRef.current.formatFileMessage(fileData);
      
      if (!fileMessage) {
        console.log('File message already processed');
        return;
      }

      setMessages(prev => {
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        return [...withCompletedStatus, fileMessage];
      });

      setIsTyping(false);
      setIsLoadingAnswer(false);
      setUploadingFiles(false);
    }
  }, []);

  // Use the hook for MESSAGING, but we ignore its 'isConnected' return for the UI
  // because Redux is now the authority.
  const { sendMessage: socketSendMessage } = useChatSocket(socket, {
    currentUserId: userId,
    assistantName,
    userName,
    assistantId: ASSISTANT_ID,
    
    onMessage: (message) => {
      console.log('Received message from hook:', message);
      
      setMessages(prev => {
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        const exists = withCompletedStatus.some(msg => msg.id === message.id);
        if (exists) return withCompletedStatus;
        return [...withCompletedStatus, message];
      });
      
      if (message.type === 'ai') {
        setTimeout(() => {
          setIsTyping(false);
          setIsLoadingAnswer(false);
        }, 100);
      }
    },
    
    onStatusUpdate: (statusMessage) => {
      setMessages(prev => {
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        return [...withCompletedStatus, statusMessage];
      });
    },
    
    onError: (error) => {
      console.error('Chat error:', error);
      setSocketError(error);
      setIsTyping(false);
      setIsLoadingAnswer(false);
      setUploadingFiles(false);
      setMessages(prev => StatusManager.clearAllIncompleteStatuses(prev));
    }
  });

  // DEFINE "READY" STATE
  // The chat is only ready if the socket is connected AND we have joined the room
  const isChatReady = isSocketConnected && hasJoinedRoom;

  const fetchUserProfile = useCallback(async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const authToken = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      if (!API_URL || !authToken) return;

      const response = await fetch(`${API_URL}/api/profile`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
      });

      if (!response.ok) return;

      const profileResponse = await response.json();
      if (profileResponse.well_received && profileResponse.profile_data) {
        const profile = profileResponse.profile_data;
        const firstInitial = profile.firstname ? profile.firstname.charAt(0).toUpperCase() : '';
        const lastInitial = profile.lastname ? profile.lastname.charAt(0).toUpperCase() : '';
        setUserAvatar(firstInitial + lastInitial || 'U');
        setSenderName(profile.username || profile.firstname || 'You');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }, []);

  const initializeChat = useCallback(async (currentUserId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      if (!API_URL) throw new Error('API URL not configured');

      const queryParams = new URLSearchParams({
        chat_type: 'client_assistant',
        own_id: currentUserId,
        recipient_id: ASSISTANT_ID
      });

      const headers = { 'Content-Type': 'application/json' };
      const authToken = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const response = await fetch(`${API_URL}/api/chat?${queryParams}`, {
        method: 'GET',
        headers
      });

      let chatData = await response.json();

      if (!response.ok) {
        throw new Error(chatData.error_message || `HTTP ${response.status}: Failed to initialize chat`);
      }

      if (chatData.message_history && Array.isArray(chatData.message_history) && messageProcessorRef.current) {
        const formattedMessages = messageProcessorRef.current.formatChatHistory(chatData.message_history);
        setMessages(formattedMessages);
      }

    } catch (error) {
      console.error('Chat initialization error:', error);
      setSocketError(error.message);
    } finally {
      setIsLoadingChat(false);
    }
  }, []);

  useEffect(() => {
    setupFileTransferHandlers(handleFileReceived);
    return () => {
      removeFileTransferHandlers();
    };
  }, [handleFileReceived]);

  useEffect(() => {
    if (userId) {
      fetchUserProfile();
      initializeChat(userId);
    }
  }, [fetchUserProfile, initializeChat, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const uploadFiles = async () => {
    if (attachments.length === 0) return [];
    setUploadingFiles(true);
    const uploadedFiles = [];

    try {
      const statusMessage = StatusManager.createStatusMessage('uploading');
      if (statusMessage) {
        setMessages(prev => [...prev, statusMessage]);
      }

      for (const file of attachments) {
        try {
          await sendFileToUser(
            ASSISTANT_ID,
            file,
            ['client_assistant_chat'],
            { chat_type: 'client_assistant' }
          );
          uploadedFiles.push({
            filename: file.name,
            size: file.size,
            type: file.type
          });
        } catch (error) {
          setSocketError(`Failed to upload ${file.name}`);
        }
      }

      setMessages(prev => StatusManager.markLastStatusComplete(prev));
      return uploadedFiles;
    } catch (error) {
      setSocketError('Failed to upload files');
      return [];
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleSendMessage = async () => {
    // USE NEW REDUX STATUS
    if ((!inputValue.trim() && attachments.length === 0) || !isChatReady) return;
    if (!userId) {
        console.error("Cannot send message: Missing User ID");
        return;
    }

    setMessages(prev => StatusManager.markLastStatusComplete(prev));

    let uploadedFiles = [];
    if (attachments.length > 0) {
      uploadedFiles = await uploadFiles();
    }

    if (inputValue.trim()) {
      const messageId = `msg-${Date.now()}-${Math.random()}`;
      const userMessage = {
        id: messageId,
        type: 'user',
        content: inputValue.trim(),
        timestamp: new Date(),
        sender: userName,
        sender_id: userId,
        recipient_id: ASSISTANT_ID,
        sender_tag: 'user',
        isStatus: false
      };

      setMessages(prev => [...prev, userMessage]);
      socketSendMessage(inputValue.trim());
    }

    setInputValue('');
    setAttachments([]);
    setIsLoadingAnswer(true);
    setTimeout(() => setIsTyping(true), 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Helper formatting functions
  const formatTime = (timestamp) => new Date(timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (isLoadingChat) {
    return (
      <div className={`flex flex-col h-full bg-white ${className} border-l border-gray-200`}>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="animate-spin h-6 w-6 text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">Loading chat history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-white shadow-xl border-l border-gray-200 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <Bot size={20} className='text-blue-600' />
          <h3 className="font-semibold text-gray-800 text-base">{assistantName}</h3>
        </div>
        <div className="flex items-center gap-1">
          {onClose && (
            <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-700 transition-colors rounded-full hover:bg-gray-100">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((message) => {
          const isFromCurrentUser = message.type === 'user';
          if (message.isStatus) {
            return (
              <div key={message.id} className="flex items-start gap-2 justify-center my-3">
                <div className="flex-shrink-0 mt-0.5">
                  {!message.isComplete ? <Loader2 className="h-4 w-4 text-blue-600 animate-spin" /> : <CheckCircle className="h-4 w-4 text-green-600" />}
                </div>
                <p className={`text-xs font-medium transition-all text-center ${message.isComplete ? 'text-gray-400 line-through' : 'text-gray-600'}`}>
                  {message.content}
                </p>
              </div>
            );
          }
          return (
            <div key={message.id} className={`flex gap-3 ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}>
              {!isFromCurrentUser && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
              )}
              <div className={`flex flex-col ${isFromCurrentUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                <div className={`px-3 py-2 text-sm rounded-xl shadow-sm ${isFromCurrentUser ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                  {message.isFile && message.fileUrl ? (
                    <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline">
                      <FileText size={16} />
                      <span>{message.filename}</span>
                      {message.size_bytes && <span className="text-xs opacity-75">({formatFileSize(message.size_bytes)})</span>}
                    </a>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">{formatTime(message.timestamp)}</p>
              </div>
              {isFromCurrentUser && (
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-xs">{userAvatar}</span>
                </div>
              )}
            </div>
          );
        })}
        
        {isTyping && (
          <div className="flex gap-3 justify-start">
             <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot size={16} className="text-white" />
             </div>
             <div className="bg-gray-100 rounded-lg rounded-tl-none p-3"><Loader2 className="animate-spin h-4 w-4 text-gray-500"/></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white">
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                <Paperclip size={12} className="text-gray-400" />
                <span className="text-xs text-gray-600 max-w-[100px] truncate">{file.name}</span>
                <button onClick={() => removeAttachment(index)}><X size={12} className="text-gray-400 hover:text-gray-600" /></button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button onClick={() => fileInputRef.current?.click()} disabled={!isChatReady || uploadingFiles} className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50">
            {uploadingFiles ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={20} />}
          </button>
          <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="hidden" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif" />

          <div className="flex-1">
            <TextareaAutosize
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="How can Lancer help?"
              disabled={!isChatReady || isLoadingAnswer || uploadingFiles}
              minRows={1}
              maxRows={6}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 text-sm resize-none"
            />
          </div>

          <button onClick={handleSendMessage} disabled={(!inputValue.trim() && attachments.length === 0) || !isChatReady || isLoadingAnswer || uploadingFiles} className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
            {isLoadingAnswer || uploadingFiles ? <Loader2 size={18} className="text-white animate-spin" /> : <Send size={18} className="text-white" />}
          </button>
        </div>

        <div className="flex justify-between items-center mt-2 px-2">
          <div className="flex items-center gap-1">
            <span className="text-blue-600 text-xs">⚡</span>
            <p className="text-xs text-gray-500">{uploadingFiles ? 'Uploading files...' : 'Define your project scope and suggested tasks.'}</p>
          </div>
          
          {/* UPDATED UI: USES REDUX STATUS */}
          {!isChatReady && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${isSocketConnected ? 'text-orange-600 bg-orange-50' : 'text-red-600 bg-red-50'}`}>
              {isSocketConnected ? 'Joining Room...' : 'Reconnecting...'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AISidebarChat;