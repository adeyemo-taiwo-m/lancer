// P2PChatComponent.js - FIXED: Users join their own room, not P2P room

import { useState, useEffect, useRef } from 'react';
import { Send, User, Phone, Video, MoreVertical, Smile , Paperclip} from 'lucide-react';
import  { initializeSocket } from '../../../Components/socket';
import TextareaAutosize from 'react-textarea-autosize'
import useAxiosGetRequest from '../../../hooks/services/useAxiosGetRequest';
import useChatJoined from '../../../hooks/useChatJoined';
import { useDispatch } from 'react-redux';
import { onMessageSend } from '../../../store/slices/messengerSlice';
const P2PChatComponent = ({ 
  ownId, 
  recipientId, 
  recipientName = "Chat User",
  chatType = "human" 
}) => {
  const [messages, setMessages] = useState([]);
  const [statusUpdate, setStatusUpdate] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState(false);
  const [socketIo, setSocketIo] = useState();
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const dispatch = useDispatch();
  const {userJoined} = useChatJoined(ownId);
  const queryParams = new URLSearchParams({
    chat_type: chatType,
    own_id: ownId,
    recipient_id: recipientId
  });

  const {responseData} = useAxiosGetRequest(`chat?${queryParams.toString()}`);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(()=>{
    //Always check on the previous message, if it has messge update it with previous message, else update it with the coming message
    setMessages(prev => {
      if(prev?.length > 0) return prev;
      return responseData?.message_history;
    });
  }, [responseData?.message_history])

  useEffect(()=>{
    const socketInstance = initializeSocket();
    setSocketIo(socketInstance);
    const handleNewMessage = (message) => {
      setMessages(prev => [...prev, message]);
    }
    const handleStatusUpdate = (update) => {
      setMessages(oldUpdate => {
        if(oldUpdate.length > 0) return oldUpdate;
        return update || [];
      })
    }
    socketInstance.on('new_message', handleNewMessage);
    socketInstance.on('status_update', handleStatusUpdate);
    return ()=>{
      socketInstance.off('new_message', handleNewMessage);
      socketInstance.off('status_update', handleStatusUpdate);
    }
  }, [initializeSocket])

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

 const sendMessage = () => {
    if (!newMessage.trim() || !userJoined) {
      return;
    }

    const tempId = Date.now();
    
    // FIXED: Clean message data according to API docs
    const messageData = {
      message_content: newMessage.trim(),
      own_id: parseInt(ownId), 
      recipient_id: chatType === "human" ? parseInt(recipientId) : recipientId
    };

    // Add message to local state immediately
    const localMessage = {
      message_content: newMessage.trim(),
      own_id: ownId,
      recipient_id: recipientId,
      timestamp: new Date().getTime(),
      is_read: false,
    };

    setMessages(messageUpdate =>{
      return [...messageUpdate, localMessage];
    })
    dispatch(onMessageSend(messageData))
    setNewMessage('');

    // FIXED: Simplified typing indicator (no room needed)
    socketIo.emit('stop_typing', { userId: ownId });
  };

  // FIXED: Simplified typing indicators
  const handleTypingIndicator = () => {
    if (userJoined) {
      setIsTyping(true);
      socketIo.emit('typing', { userId: ownId, targetUserId: recipientId });
      
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socketIo.emit('stop_typing', { userId: ownId, targetUserId: recipientId });
        setIsTyping(false);
      }, 1000);
    }
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    } else if (e.key !== 'Enter' && newMessage.trim()) {
      handleTypingIndicator();
    }
  };

  // Handle input change with typing indicator
  const handleInputChange = (e) => {
    const value = e.target.value;
    setNewMessage(value);
    if (value.trim()) {
      handleTypingIndicator();
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return '';
    }
  };

  return (
  <div className="flex flex-col h-screen overflow-y-auto w-full bg-white">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E5E7EB] flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center overflow-hidden">
              <User size={20} className="text-white" />
            </div>
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${onlineStatus ? 'bg-green-500' : 'bg-gray-400'}`}></div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-base">{recipientName}</h3>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Phone className='text-gray-600' size={20} />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Video className='text-gray-600' size={20} />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <MoreVertical className='text-gray-600' size={20} />
          </button>
        </div>
      </div>

      {/* New Message Label */}
      <div className="py-3 text-center border-b border-[#E5E7EB] bg-white flex-shrink-0">
        <span className="text-sm text-gray-500 font-medium">New Message</span>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
        {messages?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="w-16 h-16 bg-gray-100 rounded-full mb-4 flex items-center justify-center">
              <User size={28} className="text-gray-400" />
            </div>
            <h3 className="text-base font-medium mb-1 text-gray-700">No messages yet</h3>
            <p className="text-center max-w-md text-sm text-gray-500">
              Start your conversation with {recipientName}
            </p>
          </div>
        ) : (
          <>
            {messages?.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.sender_id === ownId || message.sender_id === ownId ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex items-end space-x-2 max-w-xs sm:max-w-sm md:max-w-md">
                  {/* {(message.sender !== ownId && message.sender != ownId) && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <User size={16} className="text-white" />
                    </div>
                  )} */}
                  <div
                    className={`px-4 py-2.5 rounded-2xl ${
                      (message.sender_id === ownId || message.sender_id === ownId)
                        ? 'bg-[#2255D7] text-white rounded-lg'
                        : 'bg-[#F3F4F6] text-[#151B25] rounded-lg'
                    } ${message.failed ? 'opacity-50 border border-red-300' : ''}`}
                  >
                    <p className="text-sm leading-relaxed">{message.message_content}</p>
                    <div className="flex items-center justify-end mt-1">
                      <span className={`text-xs ${(message.sender_id === ownId || message.sender_id === ownId) ? 'text-blue-100' : 'text-gray-500'}`}>
                        {formatTime(message.timestamp)}
                      </span>
                      {(message.sender_id === ownId || message.sender_id == ownId) && (
                        <span className="text-xs text-blue-100 ml-2">
                          {message.pending ? '⏳' : message.failed ? '❌' : message.delivered ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                  {(message.sender_id === ownId || message.sender_id == ownId) && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-end space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-white" />
                  </div>
                  <div className="bg-gray-100 text-gray-800 px-4 py-3 rounded-2xl rounded-bl-sm">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-[#E5E7EB] bg-white flex-shrink-0">
        <div className="flex gap-2 items-center">
          <div className="flex-1 relative">
            <TextareaAutosize
              value={newMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={userJoined ? "Type a message..." : "Connecting..."}
              disabled={!userJoined}
              className="w-full px-4  pl-16 pr-4 border-none bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed transition-all text-sm resize-none placeholder-gray-400"
              minRows={3}
              maxRows={4}
            />
            
            {/* Icons inside input */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button 
                disabled={!userJoined}
                className="flex items-center justify-center hover:text-gray-700 transition-colors disabled:text-gray-300 disabled:cursor-not-allowed text-gray-500"
                title="Attach file"
              >
                <Paperclip size={20} />
              </button>
              
              <button 
                className="flex items-center justify-center hover:text-gray-700 transition-colors disabled:text-gray-300 disabled:cursor-not-allowed text-gray-500"
                title="Add emoji"
                disabled={!userJoined}
              >
                <Smile size={20} />
              </button>
            </div>
          </div>

          {/* Send Button */}
          <button 
            onClick={sendMessage}
            disabled={!newMessage.trim() || !userJoined}
            className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm flex-shrink-0"
          >
            <Send size={18} className="text-white ml-0.5" />
          </button>
        </div>
        
        {!userJoined && (
          <p className="text-sm text-red-500 mt-2 text-center">
            Connecting to chat...
          </p>
        )}
      </div>
    </div>
  );
};

export default P2PChatComponent;