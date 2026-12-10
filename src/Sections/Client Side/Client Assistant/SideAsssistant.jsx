// ==========================================
// FIXED: AISidebarChat Component (Redux Integrated)
// ==========================================
import  { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux'; // <--- NEW IMPORT
import { Send, Paperclip, Loader2, Bot, X, FileText } from 'lucide-react';
import { socket } from '../../../Components/socket';
import TextareaAutosize from 'react-textarea-autosize';
import { MessageProcessor } from '../../../utils/chat/messageProcessor';
import { ASSISTANT_ID, PROJECTMANAGER_ID } from '../../../utils/chat/chatConstant';
import useGetAuth from '../../../utils/useGetAuth';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { useSearchParams } from 'react-router-dom';
import useChatJoined from '../../../hooks/useChatJoined';
import { onMessageSend } from '../../../store/slices/messengerSlice';
import DynamicFormCard from '../../../utils/components/dynamicFormCard';

const AISidebarChat = ({
  assistantName,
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
  const [agentStatusUpdate, setAgentStatusUpdate] = useState([]);
  // const [isLoadingChat, setIsLoadingChat] = useState(true);
  // const [socketError, setSocketError] = useState('');
  const [userName, setSenderName] = useState('You');
  const [userAvatar, setUserAvatar] = useState('U');

  const [uploadingFiles, setUploadingFiles] = useState(false);


  const dispatch = useDispatch();
  const { responseData, isLoading } = useAxiosGetRequest('profile_setup');
  const getAuth = useGetAuth();
  const { user_id } = getAuth();
  const { userJoined } = useChatJoined(user_id);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageProcessorRef = useRef(null);
  const [activeForm, setActiveForm] = useState(null);


  const [searchParams, setSearchParams] = useSearchParams({
    // chat_type: 'client_assistant',
    chat_type: `${assistantName === 'Client Assistant'
      ? ASSISTANT_ID : PROJECTMANAGER_ID}`,
    own_id: user_id,
    recipient_id: `${assistantName === 'Client Assistant'
      ? ASSISTANT_ID : assistantName}`
  });
  const queryParams = searchParams.toString();
  const { responseData: chatQuery, isLoading: chatLoading } = useAxiosGetRequest(`chat?${queryParams}`);


  // Initialize MessageProcessor
  useEffect(() => {
    if (user_id) {
      messageProcessorRef.current = new MessageProcessor(user_id, assistantName, userName);
    }
  }, [assistantName, userName, user_id]);

  const fetchUserProfile = useCallback(() => {
    const firstInitial = responseData?.profile_data?.firstname?.charAt(0)?.toUpperCase() || '';
    const lastInitial = responseData?.profile_data?.lastname?.charAt(0)?.toUpperCase() || '';
    if (firstInitial !== '' || lastInitial !== '') {
      setUserAvatar(firstInitial + lastInitial || 'U');
      setSenderName(responseData?.profile_data?.firstname || 'You');
    }
  }, [responseData?.profile_data]);

  const initializeChat = useCallback(() => {
    let msg = [];
    let messageContent;
    chatQuery?.message_history?.forEach((cht) => {
      if (cht?.message_content?.includes('client_MESSAGE')) {
        messageContent = cht?.message_content?.split('-> ')[1];
        cht.message_content = messageContent;
      }
      msg.push(cht);
      const filteredMessages = msg.filter((m) => (m?.message_content !== null || m?.file_data !== null));
      setMessages(filteredMessages);
    })

    setMessages(prev => {
      if (prev.length > 0) return prev;
      return msg || [];
    });
  }
  )

  const downloadFileFromUrl = (fileName, fileUrl) => {
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a)
  }


  useEffect(() => {
    fetchUserProfile();
    initializeChat();
  }, [responseData?.profile_data, chatQuery?.message_history]);

  useEffect(() => {
    const scrollIntoView = () => {
      messagesEndRef?.current?.scrollIntoView({ behavior: 'smooth' });
    };

    scrollIntoView();
  }, [messages])

  useEffect(() => {
    const handleNewMessage = (message) => {
      if (message) {
        setIsTyping(true);
      }else{
        setIsTyping(false)
      }
      setMessages(prevM => {
        const duplicatMessaging = prevM.some(m =>
          ((m.sender_id === message.sender_id) && (m.message_content === m.message_content))
        )
        if (!duplicatMessaging) {
          return [...prevM, message]
        }
        return prevM;
      });
    }

    const handleStatusUpdate = (incoming) => {
      if(incoming) {
        setIsTyping(true)
      }
      const { update } = incoming;
      //update the update key in the status update to display the status update message 
      setAgentStatusUpdate(prevUpdate => {
        return [ ...prevUpdate, update ]
      })
      setIsTyping(false)
    }

    const handleControlInstruction = (data) => {
      const { command } = data
      if (command === 'show_form'){
        setActiveForm(data.data);
      }
    }

    socket.on('new_agent_message', handleNewMessage);
    socket.on('status_update', handleStatusUpdate);
    socket.on('control_instruction', handleControlInstruction);
    return () => {
      socket.off('new_agent_message', handleNewMessage);
      socket.off('status_update', handleStatusUpdate)
      socket.off('control_instruction', handleControlInstruction)
    }
  }, [socket]);


  const handleSendMessage = () => {
    // USE NEW REDUX STATUS
    if ((!inputValue && attachments.length === 0)) return;
    setAgentStatusUpdate([]);
    if (inputValue || attachments.length > 0) {
      const messageId = `msg-${Date.now()}-${Math.random()}`;
      const userMessage = {
        id: messageId,
        type: 'user',
        message_content: inputValue.trim(),
        timestamp: new Date(),
        sender: userName,
        sender_id: user_id,
        recipient_id: ASSISTANT_ID,
        sender_tag: 'user',
        isStatus: false
      };
      const file = [attachments[0]?.name, attachments[0]];
      const message = {
        message_content:  attachments.length > 0  ? null : userMessage.message_content,
        own_id: userMessage.sender_id,
        recipient_id: userMessage.recipient_id,
        type: 'ai',
        file_packet: attachments ? file : []

      }

      setMessages(prev => [...prev, message]);
      dispatch(onMessageSend(message))
    }
    setIsTyping(true);
    setInputValue('')
    setAttachments([]);
    setIsLoadingAnswer(true);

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

  if (chatLoading) {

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
          <h3 className="font-semibold text-gray-800 text-base" >{assistantName}</h3>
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
        {messages?.map((message, index) => {
          //if status update skip it from processing as a normal message 
          const isFromCurrentUser = message.sender_tag === 'sender_a' || message.own_id;
          const statusUpdate = message.stream_type === 'status_update';
          const sender_a = message.sender_tag === 'sender_a' || message.recipient_id === 'client_assistant';
          if(messages[index].stream_type === 'status_update' && messages[index].message_content === agentStatusUpdate){
            return;
          }
          return (
            <div key={index} 
            className={`flex gap-3 ${sender_a ? 'justify-end' : statusUpdate ? 'justify-center' :  'justify-start'}`}>

              {message.sender_tag === 'sender_b' && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>

              )}
              <div className={`flex flex-col ${sender_a ? 'items-end' : statusUpdate ?  'items-center' : 'items-start'} max-w-[80%]`}>
                <div className={`px-3 py-1 text-sm  ${sender_a ? 'bg-blue-600 text-white rounded-tr-none rounded-xl shadow-sm' : statusUpdate ? ' text-gray-500 bg-transparent opacity-50 rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none rounded-xl shadow-sm'}`}>
                  {((message.file_data || message.file_packet) && !message.message_content) ? (
                    <div className="flex items-center gap-2 ">
                      <FileText size={20} />
                     { sender_a && <span className='text-white' onClick={()=> downloadFileFromUrl(message?.file_data[0]?.file_name, message?.file_data[0]?.file_url)}>
                        {message.file_packet ? message.file_packet[0] : message.file_data[0].file_name}
                      </span>}
                     { !sender_a && <span className='text-black' onClick={()=> downloadFileFromUrl(message?.file_data[0]?.file_name, message?.file_data[0]?.file_url)}>
                        {message.file_packet ? message.file_packet[0] : message.file_data[0].file_name}
                      </span>}
                    
                      {message.size_bytes && <span className="text-xs opacity-75">({formatFileSize(message.size_bytes)})</span>}
                    </div>
                  ) : (
                    <p className={`whitespace-pre-wrap leading-relaxed ${statusUpdate ? 'text-xs': ''}`}>{message.message_content}</p>
                  )}
                </div>

              </div>
              
            </div>
          );
        })}

        {activeForm && (
          <DynamicFormCard
            schema={activeForm}
            onSubmit={(formData) => {
              const lines = Object.entries(formData)
                .map(([key, value]) => {
                  const field = activeForm.fields.find(f => f.field_id === key);
                  const label = field?.label || key;
                  const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
                  return `${label}: ${displayValue}`;
                })
                .join('\n');

              const submission = {
                form_id: activeForm.form_id,
                form_response: formData
              };
              const message = {
              message_content: `[Form Response: ${activeForm.title}]\n${lines}\n\n__form_data__:${JSON.stringify(submission)}`,
                own_id: user_id,
                recipient_id: ASSISTANT_ID,
                type: 'human'
              }
              dispatch(onMessageSend(message))
              const userMessage = {
                type: 'human',
                message_content: `📋 Form submitted: ${activeForm.title}\n${lines}`,
                own_id: user_id,
                recipient_id: ASSISTANT_ID,
              };
              setMessages(prev => [...prev, userMessage]);

              // Dismiss the form
              setActiveForm(null);
              // setIsWaitingForResponse(true);
              // setIsLoadingAnswer(true);
              setTimeout(() => setIsTyping(true), 500);
            }}
            onCancel={() => {
              setActiveForm(null);
            }}
          />
        )}

        {(agentStatusUpdate.length !== 0 && agentStatusUpdate) && (
          agentStatusUpdate.map((a, index)=>{
            return <div className="mt-1 w-full ml-auto mr-auto max-w-[284px]" key={index}>
                      <div className="text-gray-500 opacity-50 text-xs px-3 py-1 rounded-lg inline-block">
                        { a }
                      </div>
                  </div>
          })
        )}


        {
          isTyping && (
            <div className="flex gap-3 justify-start">
              <small>Thinking...</small>
            </div>
          )
        }
        <div ref={messagesEndRef} />
      </div >

      {/* Input Area */}
      < div className="border-t border-gray-200 p-4 bg-white" >
        {
          attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {attachments.map((file, index) => (
                <div key={index} className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                  <Paperclip size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-600 max-w-[100px] truncate">{file.name}</span>
                  <button onClick={() => removeAttachment(index)}><X size={12} className="text-gray-400 hover:text-gray-600" /></button>
                </div>
              ))}
            </div>
          )
        }

        < div className="flex items-center gap-2" >
          {/* userJoined */}
          < button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50" >
            {uploadingFiles ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={20} />}
          </button >
          <input ref={fileInputRef} type="file" multiple onChange={handleFileSelect} className="hidden" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif" />

          <div className="flex-1">
            <TextareaAutosize
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="How can Lancer help?"
              disabled={!userJoined || uploadingFiles}
              minRows={1}
              maxRows={6}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 text-sm resize-none"
            />
          </div>

          <button onClick={handleSendMessage} disabled={(!inputValue && attachments.length === 0) || !userJoined || uploadingFiles} className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
            {uploadingFiles ? <Loader2 size={18} className="text-white animate-spin" /> : <Send size={18} className="text-white" />}
          </button>
        </div >

        <div className="flex justify-between items-center mt-2 px-2">
          <div className="flex items-center gap-1">
            <span className="text-blue-600 text-xs">⚡</span>
            <p className="text-xs text-gray-500">{uploadingFiles ? 'Uploading files...' : 'Define your project scope and suggested tasks.'}</p>
          </div>

          {/* UPDATED UI: USES REDUX STATUS */}
          {/* {!userJoined && ( */}
          <span className={`text-xs px-2 py-0.5 rounded-full ${userJoined ? 'text-orange-600 bg-orange-50' : 'text-red-600 bg-red-50'}`}>
            {userJoined ? 'Joined' : 'Reconnecting...'}
          </span>
          {/* )} */}
        </div>
      </div >
    </div >
  );
};

export default AISidebarChat;