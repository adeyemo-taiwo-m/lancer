import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Loader2, CheckCircle, X, Paperclip, File, Download, Image, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import {
  getSocket,
  initializeSocket,
  sendFileToUser,
  setupFileTransferHandlers,
  removeFileTransferHandlers,
  downloadFileFromUrl
} from '../../../Components/socket';
import { useChatSocket } from '../../../hooks/useChatSocket';
import { StatusManager } from '../../../utils/chat/statusManager';
import { CHAT_TYPES, getProjectManagerId, getAssistantName } from '../../../utils/chat/chatConstant';

const ProjectManagerSidebar = ({
  userId,
  projectId,
  clientId,
  assistantAvatar = 'PM',
  onClose,
  className = ''
}) => {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(true);
  const [socketError, setSocketError] = useState('');
  const [userName, setUserName] = useState('You');
  const [userAvatar, setUserAvatar] = useState('U');

  // File upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const socketRef = useRef(null);
  const own_id = userId || localStorage.getItem('user_id');

  const assistantName = getAssistantName(CHAT_TYPES.PROJECT_MANAGER);
  const recipientId = getProjectManagerId(projectId);

  // ✅ Use the generalized chat socket hook
  const { sendMessage: socketSendMessage, isReady } = useChatSocket(getSocket(), {
    currentUserId: own_id,
    recipientId: recipientId,
    chatType: CHAT_TYPES.PROJECT_MANAGER,
    assistantName: assistantName,
    userName: userName,
    additionalData: { project_id: projectId },
    
    onMessage: (message) => {
      console.log('📨 Received message:', message);
      
      setMessages(prev => {
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        
        // Prevent duplicate messages
        const exists = withCompletedStatus.some(msg => msg.id === message.id);
        if (exists) {
          console.log('🔄 Duplicate message detected, skipping');
          return withCompletedStatus;
        }
        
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
      console.log('📊 Received status update:', statusMessage);
      
      setMessages(prev => {
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        return [...withCompletedStatus, statusMessage];
      });
    },
    
    onError: (error) => {
      console.error('❌ Chat error:', error);
      setSocketError(error);
      setIsTyping(false);
      setIsLoadingAnswer(false);
      setIsUploadingFile(false);
      setUploadProgress(0);
      
      setMessages(prev => StatusManager.clearAllIncompleteStatuses(prev));
    },
    
    onConnected: () => {
      console.log('✅ Socket connected');
      setIsConnected(true);
      setSocketError('');
    },
    
    onDisconnected: () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
      setIsTyping(false);
      setIsLoadingAnswer(false);
      setIsUploadingFile(false);
    }
  });

  // Fetch user profile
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
        setUserName(profile.username || profile.firstname || 'You');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }, []);

  // Initialize chat history
  const initializeChat = useCallback(async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      if (!API_URL) throw new Error('API URL not configured.');

      const queryParams = new URLSearchParams({
        chat_type: CHAT_TYPES.PROJECT_MANAGER,
        own_id: own_id,
        recipient_id: recipientId
      });

      const headers = { 'Content-Type': 'application/json' };
      const authToken = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const response = await fetch(`${API_URL}/api/chat?${queryParams}`, {
        method: 'GET',
        headers: headers,
      });

      let chatData = await response.json();

      if (!response.ok) {
        throw new Error(chatData.error_message || `Failed to initialize chat`);
      }

      // Format chat history
      if (chatData.message_history && Array.isArray(chatData.message_history)) {
        const formattedMessages = chatData.message_history.map((msg) => {
          const messageType = msg.sender_tag === 'ai' || msg.sender_tag === 'sender_b' ? 'ai' : 'user';
          const senderName = messageType === 'ai' ? assistantName : userName;

          return {
            id: msg.id || `history-${Date.now()}-${Math.random()}`,
            type: messageType,
            content: msg.message_content,
            timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
            sender: senderName,
            isStatus: false,
            serverId: msg.id,
            file: msg.file_url ? {
              url: msg.file_url,
              filename: msg.filename,
              filetype: msg.filetype,
              ext: msg.ext,
              size_bytes: msg.size_bytes
            } : null
          };
        });

        setMessages(formattedMessages);
      }

      return true;
    } catch (error) {
      console.error('Chat initialization error:', error);
      setSocketError(error.message);
      return false;
    } finally {
      setIsLoadingChat(false);
    }
  }, [assistantName, userName, recipientId, own_id]);

  // Initialize socket connection
  const initializeSocketConnection = useCallback(async () => {
    try {
      console.log('🔌 Starting socket initialization for ProjectManager...');

      await initializeSocket();
      socketRef.current = getSocket();

      console.log('✅ Socket ready for ProjectManager');
      setIsConnected(true);
      setSocketError('');
      return true;
    } catch (error) {
      console.error('❌ Socket initialization failed:', error);
      setSocketError('Failed to connect. Please refresh.');
      return false;
    }
  }, []);

  // Handle file received callback
  const handleFileReceived = useCallback((fileData) => {
    console.log('📥 File received:', fileData);

    // Check if file is relevant to this chat
    if (String(fileData.sender_id) !== recipientId) {
      return;
    }

    const fileMessage = {
      id: `file-${Date.now()}-${Math.random()}`,
      type: 'ai',
      content: `Shared a file: ${fileData.filename}`,
      timestamp: new Date(fileData.timestamp),
      sender: assistantName,
      isStatus: false,
      file: {
        url: fileData.file_url,
        filename: fileData.filename,
        filetype: fileData.filetype,
        ext: fileData.ext,
        size_bytes: fileData.size_bytes
      }
    };

    setMessages(prev => {
      const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
      return [...withCompletedStatus, fileMessage];
    });
  }, [assistantName, recipientId]);

  // Setup file transfer handlers
  useEffect(() => {
    setupFileTransferHandlers(handleFileReceived);
    
    return () => {
      removeFileTransferHandlers();
    };
  }, [handleFileReceived]);

  // Initialize on mount
  useEffect(() => {
    if (!projectId) return;

    const init = async () => {
      console.log('🚀 Initializing ProjectManager sidebar');

      const socketReady = await initializeSocketConnection();
      if (!socketReady) {
        console.error('❌ Socket not ready, aborting');
        return;
      }

      await Promise.all([
        fetchUserProfile(),
        initializeChat()
      ]);
    };

    init();
  }, [projectId, fetchUserProfile, initializeChat, initializeSocketConnection]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // File handling functions
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setSocketError('File size must be less than 5MB');
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
      setSocketError('');
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle file upload and text message
  const handleSendFileAndText = async () => {
    if (!selectedFile || !isConnected || !recipientId) {
      console.warn('Cannot send file: conditions not met');
      return;
    }

    const messageContent = inputValue.trim() || `Sent file: ${selectedFile.name}`;

    // Mark last status as complete
    setMessages(prev => StatusManager.markLastStatusComplete(prev));

    // Create temp message immediately
    const tempMessageId = `msg-${Date.now()}-${Math.random()}`;
    const userMessage = {
      id: tempMessageId,
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      sender: userName,
      isStatus: false,
      isPending: true,
      file: {
        filename: selectedFile.name,
        size_bytes: selectedFile.size,
        filetype: selectedFile.type,
        ext: `.${selectedFile.name.split('.').pop()}`
      }
    };

    // Add to UI immediately
    setMessages(prev => [...prev, userMessage]);

    try {
      setIsUploadingFile(true);
      setUploadProgress(0);

      console.log('📤 Sending file:', selectedFile.name);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      // Send file
      const fileResult = await sendFileToUser(
        recipientId,
        selectedFile,
        ['project_document'],
        {
          chat_type: CHAT_TYPES.PROJECT_MANAGER,
          project_id: projectId,
          message_content: inputValue.trim()
        }
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      console.log('✅ File sent successfully:', fileResult);

      // Update message with server response
      if (fileResult?.file_url) {
        setMessages(prev => prev.map(msg =>
          msg.id === tempMessageId
            ? {
              ...msg,
              isPending: false,
              serverId: fileResult.message_id,
              file: {
                url: fileResult.file_url,
                filename: fileResult.filename,
                filetype: fileResult.filetype,
                ext: fileResult.ext,
                size_bytes: fileResult.size_bytes
              }
            }
            : msg
        ));
      }

      // Clear file and input after successful upload
      setTimeout(() => {
        handleRemoveFile();
        setInputValue('');
        setIsUploadingFile(false);
        setUploadProgress(0);
        setIsLoadingAnswer(true);
        setTimeout(() => setIsTyping(true), 500);
      }, 500);

    } catch (error) {
      console.error('❌ Error sending file:', error);
      setSocketError(error.message || 'Failed to send file');
      setIsUploadingFile(false);
      setUploadProgress(0);

      // Mark message as failed
      setMessages(prev => prev.map(msg =>
        msg.id === tempMessageId
          ? { ...msg, isPending: false, isFailed: true }
          : msg
      ));
    }
  };

  // Send text message
  const handleSendMessage = async () => {
    // Priority: If a file is selected, use the file handler
    if (selectedFile) {
      await handleSendFileAndText();
      return;
    }

    // Fallback: Standard text message
    if (!inputValue.trim() || !isConnected || !recipientId) {
      console.warn('Cannot send: conditions not met');
      return;
    }

    const messageContent = inputValue.trim();

    // Mark last status as complete
    setMessages(prev => StatusManager.markLastStatusComplete(prev));

    // Create message immediately
    const tempMessageId = `msg-${Date.now()}-${Math.random()}`;
    const userMessage = {
      id: tempMessageId,
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      sender: userName,
      isStatus: false,
      isPending: true,
      file: null
    };

    // Add to UI immediately
    setMessages(prev => [...prev, userMessage]);

    try {
      console.log('📤 Sending message:', messageContent);

      // Use the hook's sendMessage function
      socketSendMessage(messageContent);

      // Mark as sent (server will send acknowledgment)
      setMessages(prev => prev.map(msg =>
        msg.id === tempMessageId
          ? { ...msg, isPending: false }
          : msg
      ));

      setInputValue('');
      setIsLoadingAnswer(true);
      setTimeout(() => setIsTyping(true), 500);

    } catch (error) {
      console.error('❌ Error sending message:', error);
      setSocketError(error.message || 'Failed to send');

      // Mark message as failed
      setMessages(prev => prev.map(msg =>
        msg.id === tempMessageId
          ? { ...msg, isPending: false, isFailed: true }
          : msg
      ));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (ext) => {
    const extension = ext?.toLowerCase() || '';
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(extension)) {
      return <Image size={16} />;
    }
    if (['.pdf', '.doc', '.docx', '.txt'].includes(extension)) {
      return <FileText size={16} />;
    }
    return <File size={16} />;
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
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-xs">{assistantAvatar}</span>
          </div>
          <h3 className="font-semibold text-gray-800 text-base">{assistantName}</h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-700 transition-colors rounded-full hover:bg-gray-100"
            title="Close Chat"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((message) => {
          const isFromCurrentUser = message.type === 'user';

          if (message.isStatus) {
            return (
              <div key={message.id} className="flex items-start gap-2 justify-center my-3">
                <div className="flex-shrink-0 mt-0.5">
                  {!message.isComplete ? (
                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  )}
                </div>
                <p className={`text-xs font-medium transition-all text-center ${
                  message.isComplete ? 'text-gray-400 line-through' : 'text-gray-600'
                }`}>
                  {message.content}
                </p>
              </div>
            );
          }

          return (
            <div key={message.id} className={`flex gap-3 ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}>
              {!isFromCurrentUser && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-xs">{assistantAvatar}</span>
                </div>
              )}

              <div className={`flex flex-col ${isFromCurrentUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                <div className={`px-3 py-2 text-sm rounded-xl shadow-sm ${
                  isFromCurrentUser
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>

                  {/* File attachment */}
                  {message.file && (
                    <div className={`mt-2 pt-2 border-t ${isFromCurrentUser ? 'border-blue-500' : 'border-gray-300'}`}>
                      <div className="flex items-center gap-2">
                        <div className={isFromCurrentUser ? 'text-blue-100' : 'text-gray-600'}>
                          {getFileIcon(message.file.ext)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-medium truncate ${isFromCurrentUser ? 'text-white' : 'text-gray-800'}`}>
                            {message.file.filename}
                          </p>
                          <p className={`text-xs ${isFromCurrentUser ? 'text-blue-100' : 'text-gray-500'}`}>
                            {formatFileSize(message.file.size_bytes)}
                          </p>
                        </div>
                        {message.file.url && (
                          <button
                            onClick={() => downloadFileFromUrl(message.file.url, message.file.filename)}
                            className={`p-1 rounded hover:bg-opacity-20 hover:bg-black transition-colors ${
                              isFromCurrentUser ? 'text-white' : 'text-blue-600'
                            }`}
                            title="Download file"
                          >
                            <Download size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {formatTime(message.timestamp)}
                </p>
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
              <span className="text-white font-semibold text-xs">{assistantAvatar}</span>
            </div>
            <div className="flex-1">
              <div className="bg-gray-100 rounded-lg rounded-tl-none p-3 inline-block">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white">
        {/* Error message */}
        {socketError && (
          <div className="mb-3 p-2 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg flex items-center justify-between">
            <p>{socketError}</p>
            <button onClick={() => setSocketError('')} className="ml-2 p-1 hover:bg-red-200 rounded-full">
              <X size={14} />
            </button>
          </div>
        )}

        {/* File upload progress */}
        {isUploadingFile && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-900">Uploading file...</span>
              <span className="text-sm font-medium text-blue-900">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Selected file preview */}
        {selectedFile && !isUploadingFile && (
          <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="text-gray-600">
                  {getFileIcon(`.${selectedFile.name.split('.').pop()}`)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-gray-800">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <button
                onClick={handleRemoveFile}
                className="ml-4 p-1 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"
                title="Remove file"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-end border border-gray-300 rounded-lg bg-gray-50 focus-within:border-blue-500 transition-colors">
          {/* File Input Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.webp"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-gray-500 hover:text-blue-600 disabled:opacity-50 transition-colors"
            title="Attach file"
            disabled={!isConnected || isUploadingFile || isLoadingAnswer}
          >
            <Paperclip size={20} />
          </button>

          {/* Text Area */}
          <TextareaAutosize
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            minRows={1}
            maxRows={4}
            placeholder={isUploadingFile ? "Uploading file..." : "Type a message..."}
            className="flex-1 resize-none bg-transparent p-3 text-gray-800 focus:outline-none disabled:cursor-not-allowed"
            disabled={!isConnected || isLoadingAnswer}
          />

          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            className={`p-3 rounded-r-lg disabled:opacity-50 transition-colors ${
              (inputValue.trim() || selectedFile) && !isLoadingAnswer
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-500'
            }`}
            title="Send message"
            disabled={!isConnected || isLoadingAnswer || isUploadingFile || (!inputValue.trim() && !selectedFile)}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectManagerSidebar;