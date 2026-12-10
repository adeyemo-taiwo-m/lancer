import { useState, useEffect, useRef, useContext } from 'react';
import { Send, File, CircleArrowDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { initializeSocket } from '../../../Components/socket';
import TextareaAutosize from 'react-textarea-autosize';
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import { useDispatch } from 'react-redux';
import { onMessageSend } from '../../../store/slices/messengerSlice';
import useChatJoined from '../../../hooks/useChatJoined';
import FilePicker from '../../../utils/components/filePicker';
import { PickerContext } from '../../../utils/contexts/pickerContext';


const ProjectManager = ({
  userId,
  projectId,
  picker,
  clientId,
  chat_type = 'project_manager',
  assistantName = 'Project Manager',
  assistantAvatar = 'PM',
  className = '',
  onMessageSent
}) => {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [agentUpdate, setAgentUpdate] = useState([]);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [socketError, setSocketError] = useState('');
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [userName, setUserName] = useState('You');
  const currentFile = useContext(PickerContext);
  const { selectedFile } = currentFile;

  const { userJoined } = useChatJoined(userId);
  const dispatch = useDispatch();
  const pmFeedUrl = projectId
    ? `message/${encodeURIComponent(projectId)}?window_days=30&project_id=${encodeURIComponent(projectId)}`
    : null;
  const { responseData, isLoading } = useAxiosGetRequest(pmFeedUrl);

  const clearLoadingStates = () => {
    setIsTyping(false);
    setIsLoadingAnswer(false);
    setIsWaitingForResponse(false);
    setStatusMessage('');
  };


  useEffect(() => {
    const raw = Array.isArray(responseData?.messages)
      ? responseData.messages
      : Array.isArray(responseData?.message_history)
      ? responseData.message_history
      : [];
    const formattedMessages = [...raw].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );
    setMessages((msg) => {
      if (msg?.length > 0 && formattedMessages.length === 0) return msg;
      return formattedMessages;
    });
  }, [responseData]);

  useEffect(() => {
    const socket = initializeSocket();
    const handleNewMessage = (msg) => {
      setAgentUpdate([])
      if(msg){
        setIsTyping(true)
      }
      setMessages(prevM => {
        //check for duplicate message
        const duplicateMessaging = prevM?.some(m =>
          ((m.sender_id === msg.sender_id) && (m.message_content === msg.message_content)));
        if (!duplicateMessaging) {
          return [...prevM, msg]
        }
        return prevM;
      })
      clearLoadingStates();
      setIsTyping(false)
    }

    const handleStatusUpdate = (newUpdate) => {
      if(newUpdate){
        setIsTyping(true)
      }
      const {update} = newUpdate;
      setAgentUpdate((oldUpdate) => {
        setIsTyping(false)
        return [ ...oldUpdate, update ];
      })
    }
    socket.on('new_agent_message', handleNewMessage);
    socket.on('status_update', handleStatusUpdate);
    return () => {
      socket.off('new_message', handleNewMessage);
    }
  }, [initializeSocket])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ✅ UPDATED: Send message function with status completion
  const handleSendMessage = () => {
    if (!inputValue.trim() && !userJoined && !selectedFile) {
      return;
    }

    setStatusMessage([])
    const userMessage = {
      message_content: inputValue.trim(),
      timestamp: new Date().getTime(),
      sender_tag: 'sender_a',
      own_id: userId,
      recipient_id: projectId,
      is_read: false
    };



    const file = [selectedFile?.name, selectedFile];

    const messagePayload = {
      message_content: ((selectedFile && inputValue ) || (inputValue && !selectedFile)) ? inputValue.trim() : null,
      own_id: parseInt(userId),
      recipient_id: projectId,
      type: 'ai',
      file_packet: selectedFile ? file : []
    };

    setMessages(prev => {
      return [...prev, messagePayload];
    });

    dispatch(onMessageSend(messagePayload));
    picker.onFileReset();
    setInputValue('');
    setIsWaitingForResponse(true);
    setIsLoadingAnswer(true);
    setTimeout(() => setIsTyping(true), 500);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };


  const handleFileDownLoad =(fileName, fileUrl)=>{
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTime = () => {
    return new Date().getTime();
  }

  if (isLoading) {
    return (
      <div className={`flex flex-col h-full bg-gray-50 ${className}`}>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading chat history...</p>
            {statusMessage && (
              <p className="text-sm text-gray-500 mt-2">{statusMessage}</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-gray-50 ${className}`}>
      {/* Error Display */}
      {socketError && (
        <div className="px-4 py-3 bg-red-50 border-b border-red-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{socketError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoadingAnswer && (
        <div className="px-4 py-3 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-3"></div>
            <p className="text-sm text-blue-800">{statusMessage || 'The PM is processing...'}</p>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-2 py-6">
        <div className="space-y-6">

          {messages?.map((message, index) => {
            let file;
            const isFromCurrentUser = message.sender_tag !== 'sender_b';
            if(message?.file_data || message?.file_packet){
              file = message?.file_packet ? message?.file_packet[1].name : message?.file_data[0]?.file_name;
              if(file.length > 15){
                let f = file.split('.');
                const s = f[0]?.substring(0, 10);
                return file = `${s + '...' + f[1]}`;
              }
              return file;
            }

            return (
              <div key={index} className={`flex gap-3 ${(message.stream_type === 'status_update') ? 'justify-start' :
                  isFromCurrentUser ? 'justify-end' : 'justify-start'
                }`}>
                {/* ✅ UPDATED: Status message with spinner/checkmark */}
                {(message.stream_type === 'status_update') && (
                  <div className="flex items-start gap-3 px-2 ml-[36px]">
                    <div className="flex-1 rounded-xl px-4 py-2 text-gray-300 max-w-[80%] sm:max-w-[75%] md:max-w-[70%] lg:max-w-[65%]">
                      <p className={`text-sm text-gray-100 opacity-50 leading-relaxed transition-colors duration-300 
                      ${message.isComplete ? 'text-gray-500' : 'text-gray-600 font-medium'
                        }`
                      }>
                        {message.message_content}
                      </p>
                    </div>
                  </div>
                )}

                {message.stream_type !== 'status_update' && <>
                  {!isFromCurrentUser && (
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-white font-semibold text-xs">{assistantAvatar}</span>
                    </div>
                  )}
                  <div className={`flex flex-col ${isFromCurrentUser ? 'items-end' : 'items-start'
                    } ${isFromCurrentUser ? 'max-w-[75%] sm:max-w-[70%] md:max-w-[65%] lg:max-w-[60%]' :
                      'max-w-[80%] sm:max-w-[75%] md:max-w-[70%] lg:max-w-[65%]'
                    }`}>
                    { (message.message_content !== null && (!message.file_data || !message?.file_packet)) && <div className={`rounded-2xl px-4 py-3 shadow-sm ${isFromCurrentUser
                      ? 'bg-primary text-white rounded-lg'
                      : 'bg-[#F3F4F6] text-gray-800 border border-gray-200 rounded-bl-md'
                      }`}>
                      <p className="whitespace-pre-wrap leading-relaxed text-sm">{message.message_content}</p>
                    </div>}
                    
                        { (message?.file_data || message?.file_packet ) && <div 
                          className={`px-4 py-2.5 rounded-2xl text-sm 
                            flex items-center gap-4 justify-between
                            px-2 py-4
                            leading-relaxed shadow-sm ${
                          isFromCurrentUser
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-900 border border-gray-200'
                        }`}>
                          <div><File size={18} className={`ml-0.5 ${isFromCurrentUser ? 'text-white' : 'text-black'}`} /></div>
                          <div>
                            { file }
                          </div>
                          {!isFromCurrentUser && <div className="cursor-pointer"
                            onClick={()=>handleFileDownLoad(message?.file_data[0].file_name, message?.file_data[0].file_url)}
                          >
                            <CircleArrowDown size={18} className={`ml-0.5 ${isFromCurrentUser ? 'text-white' : 'text-black'}`} /></div>}
                        </div>}


                        {((message?.file_data || message.file_packet ) && message?.message_content) && <div className='flex flex-col gap-4'>
                          <div className='flex justify-between items-center gap-4'>
                            <div><File size={18} className= {` ml-0.5 ${isFromCurrentUser ? 'text-white' : 'text-black'}`} /></div>
                            <div>{ file }</div>
                              { (message.sender_tag === 'sender_b') && <div className='cursor-pointer' 
                              onClick={()=> handleFileDownLoad(message?.file_data[0]?.file_name, message?.file_data[0]?.file_url)}>
                              <CircleArrowDown size={18} className= {` ml-0.5 ${isFromCurrentUser ? 'text-white' : 'text-black'}`}
                            /></div>}
                          </div>

                          <p className="text-sm leading-relaxed">{message?.message_content}</p>
                        </div> }
                    <p className={`text-xs text-gray-500 mt-1 px-1 ${isFromCurrentUser ? 'text-right' : 'text-left'
                      }`}>
                      {formatTime(getTime())}
                    </p>
                  </div>
                  {isFromCurrentUser && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-white font-semibold text-xs">U</span>
                    </div>
                  )}
                </>}

              </div>
            );
          })}
          {agentUpdate && (
            agentUpdate.map((a, index)=>{
              return <div className="flex justify-start" key={index}>
                        <div className="flex items-start gap-3 px-2 ml-[36px]">
                          <div className="flex-1 rounded-xl px-4 py-2 text-gray-300 max-w-[80%]">
                            <p className="text-sm text-gray-500 opacity-50 leading-relaxed font-medium">
                              {a}
                            </p>
                          </div>
                        </div>
                      </div>
            })
          )}
          {isTyping && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white font-semibold text-xs">{assistantAvatar}</span>
              </div>
              <div className="flex flex-col items-start max-w-[60%]">
                <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-gray-200">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1 px-1">
                  {assistantName} is typing...
                </p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <div className='absolute top-[17px] left-[10px]'>
              <FilePicker disabled={!userJoined} picker={picker} />
            </div>
            <TextareaAutosize
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="What do you want to get done?"
              disabled={!userJoined || isLoadingAnswer}
              className="w-full px-6 py-4 pr-12 pl-[37px] border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all text-sm resize-none"
              minRows={1}
              maxRows={6}
            />
            {inputValue && (
              <button
                onClick={() => setInputValue('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            )}
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!selectedFile && !inputValue || !userJoined}
            className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-md flex-shrink-0"
          >
            {isLoadingAnswer ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Send size={20} className="text-white ml-0.5" />
            )}
          </button>
        </div>

        {socketError && (
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex justify-center">
              <div className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600">
                {socketError} {/* Display the actual error message */}
              </div>
            </div>
          </div>
        )}

        {/* Check 2: Show active status only if no hard error */}
        {!userJoined && ( // Only show this if no hard error, not connected, but IS trying
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex justify-center">
              <div className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-600">
                Connection lost. Trying to reconnect...
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectManager;