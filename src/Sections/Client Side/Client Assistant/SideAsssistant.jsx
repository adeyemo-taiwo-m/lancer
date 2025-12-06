import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Paperclip, Loader2, CheckCircle, Bot, X, FileText } from 'lucide-react';
import { io } from "socket.io-client";

// ==========================================
// 1. CONSTANTS & UTILS
// ==========================================

const CHAT_TYPES = {
  CLIENT_ASSISTANT: 'client_assistant',
  PROJECT_MANAGER: 'project_manager',
  SUPPORT: 'support',
  GENERAL: 'general'
};

const ASSISTANT_IDS = {
  CLIENT_ASSISTANT: 'client_assistant',
  PROJECT_MANAGER: 'project_manager',
  SUPPORT: 'support_assistant',
  GENERAL: 'general_assistant'
};

const STATUS_MESSAGE_MAP = {
  'initializing': 'Setting up your AI assistant...',
  'connecting': 'Connecting to AI services...',
  'processing': 'Processing your request...',
  'generating': 'Generating response...',
  'uploading': 'Uploading files...',
  'analyzing': 'Analyzing your project...',
  'creating': 'Creating project structure...',
  'updating': 'Updating project details...'
};

const getAssistantName = (chatType) => {
  const names = {
    [CHAT_TYPES.CLIENT_ASSISTANT]: 'Client Assistant',
    [CHAT_TYPES.PROJECT_MANAGER]: 'Project Manager',
    [CHAT_TYPES.SUPPORT]: 'Support Assistant',
    [CHAT_TYPES.GENERAL]: 'General Assistant'
  };
  return names[chatType] || 'Assistant';
};

// ==========================================
// 2. LOGIC CLASSES (StatusManager & MessageProcessor)
// ==========================================

class StatusManager {
  static createStatusMessage(statusKey) {
    const customMessage = STATUS_MESSAGE_MAP[statusKey];
    if (!customMessage) return null;

    return {
      id: `status-${Date.now()}-${Math.random()}`,
      type: 'status',
      content: customMessage,
      timestamp: new Date().toISOString(),
      sender: 'System',
      sender_id: 'status',
      isStatus: true,
      isComplete: false,
      startedAt: new Date().toISOString()
    };
  }

  static markLastStatusComplete(messages) {
    const lastStatusIndex = messages.reduceRight((acc, msg, idx) => {
      if (acc === -1 && msg.isStatus && !msg.isComplete) return idx;
      return acc;
    }, -1);

    if (lastStatusIndex === -1) return messages;

    const updated = [...messages];
    updated[lastStatusIndex] = {
      ...updated[lastStatusIndex],
      isComplete: true,
      completedAt: new Date().toISOString()
    };
    return updated;
  }

  static clearAllIncompleteStatuses(messages) {
    return messages.map(msg =>
      msg.isStatus && !msg.isComplete
        ? { ...msg, isComplete: true, completedAt: new Date().toISOString() }
        : msg
    );
  }
}

// HELPER: Simple hash function for Deterministic IDs
const generateHash = (str) => {
  let hash = 0;
  if (!str || str.length === 0) return hash;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

// ==========================================
// 3. SOCKET LOGIC (Simplified Singleton)
// ==========================================

let socketInstance = null;
let isConnected = false;
let userJoined = false;

const getSocket = () => socketInstance;
const getConnectionStatus = () => ({ isConnected, userJoined });

const initializeSocket = () => {
  return new Promise((resolve, reject) => {
    if (socketInstance && socketInstance.connected) {
      resolve(socketInstance);
      return;
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    
    // Create new socket if doesn't exist
    if (!socketInstance) {
      socketInstance = io(API_URL, {
        autoConnect: false,
        path: "/socket.io/",
        transports: ['websocket', 'polling'],
        auth: (cb) => {
          const token = localStorage.getItem('access_jwt');
          const userId = localStorage.getItem('user_id');
          cb({ token, user_id: userId });
        }
      });
    }

    // Handlers
    const onConnect = () => {
        isConnected = true;
        // Mock join for demo purposes, in real app this emits 'join'
        userJoined = true;
        resolve(socketInstance);
    };

    const onError = (err) => {
        console.warn("Socket connection failed (check your API URL):", err);
        // We resolve anyway to let the UI load in offline mode for demo
        reject(err);
    };

    socketInstance.on('connect', onConnect);
    socketInstance.on('connect_error', onError);

    if (!socketInstance.connected) {
        socketInstance.connect();
    }
  });
};

const sendFileToUser = async (recipientId, file) => {
    // Mock file upload delay
    return new Promise(resolve => setTimeout(resolve, 1000));
};

const setupFileTransferHandlers = (cb) => {
    if(socketInstance) socketInstance.on('file_received', cb);
};

const removeFileTransferHandlers = () => {
    if(socketInstance) socketInstance.removeAllListeners('file_received');
};

// ==========================================
// 4. CUSTOM HOOK: useChatSocket
// ==========================================

const useChatSocket = (socket, { onMessage, onStatusUpdate, onError, onConnected, onDisconnected }) => {
    useEffect(() => {
        if (!socket) return;

        const handleMessage = (data) => {
            // Simplified handling for demo
            if (onMessage) onMessage({
                id: data.id || `msg-${Date.now()}`,
                content: data.message_content,
                type: data.sender_tag === 'ai' ? 'ai' : 'user',
                timestamp: new Date(),
                isStatus: false
            });
        };

        socket.on('message', handleMessage);
        socket.on('connect', onConnected);
        socket.on('disconnect', onDisconnected);
        socket.on('error', onError);

        return () => {
            socket.off('message', handleMessage);
            socket.off('connect', onConnected);
            socket.off('disconnect', onDisconnected);
            socket.off('error', onError);
        };
    }, [socket, onMessage, onConnected, onDisconnected, onError]);

    const sendMessage = (content) => {
        if (socket && socket.connected) {
            socket.emit('send_message', { message_content: content });
        }
    };

    return { sendMessage };
};

// ==========================================
// 5. MAIN COMPONENT
// ==========================================

const AISidebarChat = ({ onClose, className = '' }) => {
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
  // Mock ID if not in local storage
  const own_id = useRef(localStorage.getItem('user_id') || 'test-user-123');
  const initAttempted = useRef(false);

  const assistantName = getAssistantName(CHAT_TYPES.CLIENT_ASSISTANT);
  const recipientId = ASSISTANT_IDS.CLIENT_ASSISTANT;

  // --- 1. Socket Initialization ---
  useEffect(() => {
    if (initAttempted.current) return;
    initAttempted.current = true;

    const initSocket = async () => {
      try {
        await initializeSocket();
        socketRef.current = getSocket();
        setSocketReady(true);
        setInitializingSocket(false);
      } catch (e) {
        console.log("Proceeding in offline/demo mode");
        setInitializingSocket(false);
      }
    };
    initSocket();
  }, []);

  // --- 2. Chat Socket Hook ---
  const { sendMessage: socketSendMessage } = useChatSocket(socketRef.current, {
    currentUserId: own_id.current,
    recipientId: recipientId,
    chatType: CHAT_TYPES.CLIENT_ASSISTANT,
    assistantName: assistantName,
    userName: userName,
    
    // SAFE UPDATE: Merge new messages with existing state
    onMessage: (message) => {
      setMessages(prev => {
        // Mark previous status as complete
        const withCompletedStatus = StatusManager.markLastStatusComplete(prev);
        
        // Prevent duplicates using ID check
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
      setSocketError(typeof error === 'string' ? error : 'Connection error');
      setIsTyping(false);
      setIsLoadingAnswer(false);
      setMessages(prev => StatusManager.clearAllIncompleteStatuses(prev));
    },
    
    onConnected: () => {
      setIsConnected(true);
      setSocketError('');
    },
    
    onDisconnected: () => {
      setIsConnected(false);
      setIsTyping(false);
    }
  });

  // --- 3. Initialize Chat History (FIXED RACE CONDITION & AUTO-HEAL) ---
  const initializeChat = useCallback(async (currentUserId) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const authToken = localStorage.getItem('access_jwt');
      
      // Mock Data if API fails or missing
      if (!API_URL) {
         setMessages([{
             id: 'welcome-msg',
             type: 'ai',
             content: 'Hello! I am your AI Assistant. How can I help you today?',
             timestamp: new Date(),
             sender: assistantName,
             isStatus: false
         }]);
         setIsLoadingChat(false);
         return;
      }

      const queryParams = new URLSearchParams({
        chat_type: CHAT_TYPES.CLIENT_ASSISTANT,
        own_id: currentUserId,
        recipient_id: recipientId
      });

      const response = await fetch(`${API_URL}/api/chat?${queryParams}`, {
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        }
      });

      if (!response.ok) throw new Error('Failed to load history');
      const chatData = await response.json();

      if (chatData.message_history && Array.isArray(chatData.message_history)) {
        const formattedHistory = chatData.message_history.map(msg => {
            const isAI = msg.sender_tag === 'ai' || msg.sender_tag === 'sender_b';
            
            // Reconstruct deterministic ID to match live processor
            const contentHash = msg.message_content ? 
                msg.message_content.split('').reduce((a,b)=>{a=((a<<5)-a)+b.charCodeAt(0);return a&a},0) : 0;
            const deterministicId = msg.id || `${msg.sender_id || msg.own_id}-${msg.timestamp || 'no-time'}-${Math.abs(contentHash)}`;

            return {
                id: deterministicId,
                type: isAI ? 'ai' : 'user',
                content: msg.message_content,
                timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
                sender: isAI ? assistantName : userName,
                isFile: !!msg.file_url,
                fileUrl: msg.file_url,
                filename: msg.filename,
                size_bytes: msg.size_bytes,
                isStatus: false
            };
        });

        // Smart Merge Logic
        setMessages(currentLiveMessages => {
            const mergedMap = new Map();
            formattedHistory.forEach(m => mergedMap.set(m.id, m));

            // Keep live messages if they aren't in history yet
            currentLiveMessages.forEach(m => {
                if (!mergedMap.has(m.id)) {
                    mergedMap.set(m.id, m);
                }
            });

            const mergedArray = Array.from(mergedMap.values())
                .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

            // AUTO-HEAL: If we were waiting for an answer, check if it arrived in history
            const lastMsg = mergedArray[mergedArray.length - 1];
            if (lastMsg && lastMsg.type === 'ai') {
                setTimeout(() => {
                    setIsLoadingAnswer(false);
                    setIsTyping(false);
                }, 100);
            }

            return mergedArray;
        });
      }
    } catch (error) {
      console.warn('Chat init error (using offline mode):', error);
      setIsLoadingChat(false);
    } finally {
      setIsLoadingChat(false);
    }
  }, [assistantName, userName, recipientId]);

  // --- 4. WATCHDOG: Poll for missed messages if stuck loading ---
  useEffect(() => {
    let watchdogTimer;
    if (isLoadingAnswer && own_id.current) {
        // Poll every 4 seconds if stuck loading
        watchdogTimer = setInterval(() => {
            console.log('🐕 Watchdog: Polling for missed messages...');
            initializeChat(own_id.current);
        }, 4000); 
    }
    return () => clearInterval(watchdogTimer);
  }, [isLoadingAnswer, initializeChat]);

  // Main Effect
  useEffect(() => {
    // If socket is ready (or failed to connect but we proceed), load chat
    if (!initializingSocket && own_id.current) {
        initializeChat(own_id.current);
    }
  }, [initializingSocket, initializeChat]);

  // Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isLoadingAnswer]);

  // Handle Send
  const handleSendMessage = async () => {
    if ((!inputValue.trim() && attachments.length === 0)) return;
    
    // Clear status
    setMessages(prev => StatusManager.markLastStatusComplete(prev));

    // Fake Uploads
    if (attachments.length > 0) {
        setUploadingFiles(true);
        const statusMsg = StatusManager.createStatusMessage('uploading');
        setMessages(p => [...p, statusMsg]);
        await new Promise(r => setTimeout(r, 1500)); // Simulate upload
        setMessages(p => StatusManager.markLastStatusComplete(p));
        setUploadingFiles(false);
    }

    // Text Message
    if (inputValue.trim()) {
        const tempId = `temp-${Date.now()}`; 
        const userMsg = {
            id: tempId,
            type: 'user',
            content: inputValue.trim(),
            timestamp: new Date(),
            sender: userName,
            sender_id: own_id.current,
            isStatus: false
        };
        
        setMessages(prev => [...prev, userMsg]);
        socketSendMessage(inputValue.trim());

        // Simulate AI Response if offline
        if (!isConnected) {
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: `ai-${Date.now()}`,
                    type: 'ai',
                    content: "I'm currently in demo mode since I can't reach your backend, but I received your message!",
                    timestamp: new Date(),
                    sender: assistantName,
                    isStatus: false
                }]);
                setIsLoadingAnswer(false);
                setIsTyping(false);
            }, 2000);
        }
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

  const formatFileSize = (bytes) => {
    if(!bytes) return '';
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
            <p className="text-gray-600">{initializingSocket ? 'Connecting...' : 'Loading chat...'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-white shadow-xl border-l border-gray-200 ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <Bot size={20} className='text-blue-600' />
          <h3 className="font-semibold text-gray-800 text-base">{assistantName}</h3>
        </div>
        {onClose && (
            <button onClick={onClose} className="p-1 text-gray-500 hover:bg-gray-100 rounded-full">
                <X size={18} />
            </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((message) => {
          const isUser = message.type === 'user';
          if (message.isStatus) {
            return (
              <div key={message.id} className="flex items-start gap-2 justify-center my-3">
                 <div className="flex-shrink-0 mt-0.5">
                    {!message.isComplete ? <Loader2 className="h-4 w-4 text-blue-600 animate-spin"/> : <CheckCircle className="h-4 w-4 text-green-600"/>}
                 </div>
                 <p className="text-xs text-gray-600">{message.content}</p>
              </div>
            );
          }
          return (
            <div key={message.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
               {!isUser && <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0"><Bot size={16} className="text-white"/></div>}
               <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[80%]`}>
                  <div className={`px-3 py-2 text-sm rounded-xl shadow-sm ${isUser ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                    {message.isFile ? (
                        <a href={message.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:underline">
                            <FileText size={16}/>
                            <span>{message.filename}</span>
                            <span className="text-xs opacity-75">({formatFileSize(message.size_bytes)})</span>
                        </a>
                    ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{message.timestamp instanceof Date ? message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}</p>
               </div>
            </div>
          );
        })}
        {isTyping && (
             <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center"><Bot size={16} className="text-white"/></div>
                <div className="bg-gray-100 rounded-lg p-3"><div className="flex gap-1"><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"/><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"/><div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"/></div></div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4 bg-white">
         {attachments.length > 0 && (
             <div className="flex gap-2 mb-2 flex-wrap">
                 {attachments.map((f,i) => (
                     <div key={i} className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-full border">
                         <Paperclip size={12}/> <span className="text-xs truncate max-w-[100px]">{f.name}</span>
                         <button onClick={()=>setAttachments(p=>p.filter((_,idx)=>idx!==i))}><X size={12}/></button>
                     </div>
                 ))}
             </div>
         )}
         <div className="flex items-center gap-2">
            <button onClick={()=>fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-gray-600"><Paperclip size={20}/></button>
            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e)=>setAttachments([...attachments, ...Array.from(e.target.files)])}/>
            <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                }}
                onKeyDown={handleKeyPress}
                placeholder="Type a message..."
                rows={1}
                className="w-full px-4 py-2 bg-gray-50 border rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm max-h-32 overflow-y-auto"
            />
            <button onClick={handleSendMessage} disabled={!inputValue.trim() && attachments.length===0} className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 text-white disabled:bg-gray-300">
                {isLoadingAnswer || uploadingFiles ? <Loader2 size={18} className="animate-spin"/> : <Send size={18}/>}
            </button>
         </div>
      </div>
    </div>
  );
};

export default AISidebarChat;