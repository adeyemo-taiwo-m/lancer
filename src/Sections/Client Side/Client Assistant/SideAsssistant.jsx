import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Paperclip, Loader2, CheckCircle, Bot, X, FileText } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';
import { 
  getSocket, 
  initializeSocket, 
  getConnectionStatus,
  sendFileToUser, 
  setupFileTransferHandlers, 
  removeFileTransferHandlers 
} from '../../../Components/socket';
import { useChatSocket } from '../../../hooks/useChatSocket';
import { StatusManager } from '../../../utils/chat/statusManager';
import { CHAT_TYPES, ASSISTANT_IDS, getAssistantName } from '../../../utils/chat/chatConstant';
// import ConnectionDebugger from './ConnectionDebugger'; // Uncomment for debugging

const AISidebarChat = ({
  onActionClick,
  onClose,
  className = ''
}) => {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isLoadingChat, setIsLoadingChat] = useState(true);
  const [socketError, setSocketError] = useState('');
  const [userName, setUserName] = useState('You');
  const [userAvatar, setUserAvatar] = useState('U');
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [socketReady, setSocketReady] = useState(false);
  const [initializingSocket, setInitializingSocket] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const socketRef = useRef(null);
  const own_id = useRef(localStorage.getItem('user_id'));
  const initAttempted = useRef(false);

  const assistantName = getAssistantName(CHAT_TYPES.CLIENT_ASSISTANT);
  const recipientId = ASSISTANT_IDS.CLIENT_ASSISTANT;

  // ✅ Initialize socket with better error handling and retry logic
  useEffect(() => {
    if (initAttempted.current) return;
    initAttempted.current = true;

    const initSocket = async () => {
      let retries = 3;
      let delay = 1000;

      while (retries > 0) {
        try {
          console.log(`🔌 Initializing socket for Client Assistant (${retries} attempts left)...`);
          
          // Check if already initialized
          const status = getConnectionStatus();
          console.log('📊 Current status:', status);
          
          if (status.isConnected && status.userJoined) {
            console.log('✅ Socket already initialized');
            socketRef.current = getSocket();
            setSocketReady(true);
            setInitializingSocket(false);
            return;
          }
          
          // Initialize
          await initializeSocket();
          
          // Wait for connection
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Check again
          const newStatus = getConnectionStatus();
          console.log('📊 New status:', newStatus);
          
          if (newStatus.isConnected && newStatus.userJoined) {
            socketRef.current = getSocket();
            setSocketReady(true);
            setInitializingSocket(false);
            console.log('✅ Socket initialized successfully');
            return;
          }
          
          retries--;
          if (retries > 0) {
            console.log(`⏳ Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 1.5; // Exponential backoff
          }
        } catch (error) {
          console.error('❌ Socket initialization error:', error);
          retries--;
          
          if (retries > 0) {
            console.log(`⏳ Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 1.5;
          } else {
            setSocketError('Failed to connect. Please refresh the page.');
            setInitializingSocket(false);
          }
        }
      }
    };

    initSocket();
  }, []);

  // ✅ Use the generalized chat socket hook (only after socket is ready)
  const { sendMessage: socketSendMessage, isReady } = useChatSocket(socketRef.current, {
    currentUserId: own_id.current,
    recipientId: recipientId,
    chatType: CHAT_TYPES.CLIENT_ASSISTANT,
    assistantName: assistantName,
    userName: userName,
    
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
      setUploadingFiles(false);
      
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
      setUploadingFiles(false);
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
  const initializeChat = useCallback(async (currentUserId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      if (!API_URL) throw new Error('API URL not configured');

      const queryParams = new URLSearchParams({
        chat_type: CHAT_TYPES.CLIENT_ASSISTANT,
        own_id: currentUserId,
        recipient_id: recipientId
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
            sender_id: msg.sender_id,
            recipient_id: msg.recipient_id,
            sender_tag: msg.sender_tag,
            isStatus: false,
            isFile: !!msg.file_url,
            fileUrl: msg.file_url,
            filename: msg.filename,
            size_bytes: msg.size_bytes
          };
        });

        setMessages(formattedMessages);
      }

    } catch (error) {
      console.error('Chat initialization error:', error);
      setSocketError(error.message);
    } finally {
      setIsLoadingChat(false);
    }
  }, [assistantName, userName, recipientId]);

  // Handle file received callback
  const handleFileReceived = useCallback((fileData) => {
    console.log('📥 File received in chat:', fileData);

    if (String(fileData.sender_id) !== recipientId) {
      return; // Not for this chat
    }

    const fileMessage = {
      id: `file-${Date.now()}-${Math.random()}`,
      type: 'ai',
      content: `Shared a file: ${fileData.filename}`,
      timestamp: new Date(fileData.timestamp),
      sender: assistantName,
      isStatus: false,
      isFile: true,
      fileUrl: fileData.file_url,
      filename: fileData.filename,
      size_bytes: fileData.size_bytes
    };

    setMessages(prev => {
      const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
      return [...withCompletedStatus, fileMessage];
    });

    setIsTyping(false);
    setIsLoadingAnswer(false);
    setUploadingFiles(false);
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
    const currentUserId = own_id.current;
    if (currentUserId && socketReady) {
      fetchUserProfile();
      initializeChat(currentUserId);
    } else if (!socketReady) {
      console.log('⏳ Waiting for socket to be ready...');
    } else {
      setIsLoadingChat(false);
    }
  }, [fetchUserProfile, initializeChat, socketReady]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Upload files before sending message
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
        console.log('📤 Uploading file:', file.name);

        try {
          await sendFileToUser(
            recipientId,
            file,
            ['client_assistant_chat'],
            { chat_type: CHAT_TYPES.CLIENT_ASSISTANT }
          );

          uploadedFiles.push({
            filename: file.name,
            size: file.size,
            type: file.type
          });
        } catch (error) {
          console.error('Error uploading file:', file.name, error);
          setSocketError(`Failed to upload ${file.name}`);
        }
      }

      setMessages(prev => StatusManager.markLastStatusComplete(prev));
      return uploadedFiles;
    } catch (error) {
      console.error('Error in file upload process:', error);
      setSocketError('Failed to upload files');
      return [];
    } finally {
      setUploadingFiles(false);
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if ((!inputValue.trim() && attachments.length === 0) || !isConnected) return;

    setMessages(prev => StatusManager.markLastStatusComplete(prev));

    const userId = own_id.current;

    // Upload files first if any
    let uploadedFiles = [];
    if (attachments.length > 0) {
      uploadedFiles = await uploadFiles();
    }

    // Send text message if there is one
    if (inputValue.trim()) {
      const messageId = `msg-${Date.now()}-${Math.random()}`;

      const userMessage = {
        id: messageId,
        type: 'user',
        content: inputValue.trim(),
        timestamp: new Date(),
        sender: userName,
        sender_id: userId,
        recipient_id: recipientId,
        sender_tag: 'user',
        isStatus: false
      };

      setMessages(prev => [...prev, userMessage]);

      // Use the hook's sendMessage function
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

  if (isLoadingChat || initializingSocket) {
    return (
      <div className={`flex flex-col h-full bg-white ${className} border-l border-gray-200`}>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="animate-spin h-6 w-6 text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">
              {initializingSocket ? 'Connecting...' : 'Loading chat history...'}
            </p>
            {socketError && (
              <p className="text-red-600 text-sm mt-2">{socketError}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-white shadow-xl border-l border-gray-200 ${className}`}>
      {/* Uncomment for debugging */}
      {/* <ConnectionDebugger socketRef={socketRef} chatType={CHAT_TYPES.CLIENT_ASSISTANT} /> */}
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <Bot size={20} className='text-blue-600' />
          <h3 className="font-semibold text-gray-800 text-base">{assistantName}</h3>
        </div>
        <div className="flex items-center gap-1">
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
                  <Bot size={16} className="text-white" />
                </div>
              )}

              <div className={`flex flex-col ${isFromCurrentUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                <div className={`px-3 py-2 text-sm rounded-xl shadow-sm ${
                  isFromCurrentUser
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-gray-100 text-gray-800 rounded-tl-none'
                }`}>
                  {message.isFile && message.fileUrl ? (
                    <a
                      href={message.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 hover:underline"
                    >
                      <FileText size={16} />
                      <span>{message.filename}</span>
                      {message.size_bytes && (
                        <span className="text-xs opacity-75">
                          ({formatFileSize(message.size_bytes)})
                        </span>
                      )}
                    </a>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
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
              <Bot size={16} className="text-white" />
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
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                <Paperclip size={12} className="text-gray-400" />
                <span className="text-xs text-gray-600 max-w-[100px] truncate">{file.name}</span>
                <span className="text-xs text-gray-400">({formatFileSize(file.size)})</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={!isConnected || uploadingFiles}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            title="Attach files"
          >
            {uploadingFiles ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Paperclip size={20} />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
          />

          <div className="flex-1">
            <TextareaAutosize
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="How can Lancer help?"
              disabled={!isConnected || isLoadingAnswer || uploadingFiles}
              minRows={1}
              maxRows={6}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 text-sm resize-none"
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={(!inputValue.trim() && attachments.length === 0) || !isConnected || isLoadingAnswer || uploadingFiles}
            className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isLoadingAnswer || uploadingFiles ? (
              <Loader2 size={18} className="text-white animate-spin" />
            ) : (
              <Send size={18} className="text-white" />
            )}
          </button>
        </div>

        <div className="flex justify-between items-center mt-2 px-2">
          <div className="flex items-center gap-1">
            <span className="text-blue-600 text-xs">⚡</span>
            <p className="text-xs text-gray-500">
              {uploadingFiles ? 'Uploading files...' : 'Define your project scope and suggested tasks.'}
            </p>
          </div>
          {!isConnected && (
            <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
              Reconnecting
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AISidebarChat;