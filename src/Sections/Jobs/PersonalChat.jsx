// P2PChatComponent.js - Updated UI to match design

import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Phone, Video, MoreVertical, Smile, CircleArrowDown, File } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';
import { initializeSocket
} from '../../Components/socket';
import { useSearchParams } from 'react-router-dom';
import useAxiosGetRequest from '../../hooks/services/useAxiosGetRequest';
import useChatJoined from '../../hooks/useChatJoined';
import { useDispatch } from 'react-redux';
import { onMessageSend } from '../../store/slices/messengerSlice';
import useGetAuth from '../../utils/useGetAuth';
import FilePicker from '../../utils/components/filePicker';
import {
  createClientMessageId,
  mergeIncomingMessage
} from '../../utils/chat/messageIdentity';


const P2PChatComponent = ({ 
  ownId, 
  recipientId, 
  recipientName,
  chatType = "human",
  picker,
  initialMessage = null
}) => {

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [groupChat, setGroupChat] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState(false);
  const [socketInitialized, setSocketInitialized] = useState();
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const {userJoined} = useChatJoined(ownId);
  const dispatch = useDispatch();
  const getAuth = useGetAuth();
  const {user_id} = getAuth();
  const messageFeedUrl = recipientId
    ? `message/${encodeURIComponent(recipientId)}?window_days=30${
        String(chatType || '').includes('group') ? '&group=true' : ''
      }`
    : null;
  const { responseData, isLoading, errorMessage } = useAxiosGetRequest(messageFeedUrl);
  const {selectedFile, onFileReset} = picker;

  
  // Helper function to normalize IDs for consistent comparison
  const normalizeId = (id) => {
    return id ? String(id) : null;
  };

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const history = Array.isArray(responseData?.messages)
      ? responseData.messages
      : Array.isArray(responseData?.message_history)
      ? responseData.message_history
      : [];
    setMessages((prevM) => {
      if (prevM?.length > 0 && history.length === 0) return prevM;
      return history;
    });
    if (String(chatType || '').includes('group')) {
      setGroupChat(true);
    }
  }, [responseData, chatType]);

  const getUserFirstName =(username) =>{
    const user = username.split(' ');
    const firstname  = user[0].charAt(0);
    return firstname;
  }

    const handleFileDownLoad = (fileName, fileUrl)=>{
      const a = document.createElement('a');
      a.href = fileUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }


  // FIXED: No need to join P2P rooms - users are already in their own rooms
  useEffect(() => {
   const socket = initializeSocket();
   if (!socket) return;

   setSocketInitialized(socket);

    const handleNewMessage = (messageData) => {
      // const msgSender = normalizeId(messageData.sender || messageData.from || messageData.own_id);
      const msgSender = normalizeId(messageData.sender_id);
      const msgRecipient = normalizeId(messageData.recipient_id);
      // const msgRecipient = normalizeId(messageData.recipient || messageData.to || messageData.recipient_id);

      const normalizedOwnId = normalizeId(ownId);
      const normalizedRecipientId = normalizeId(recipientId);
      const incomingGroupMessaage = (messageData?.sender_id !== user_id) && messageData?.recipient_id === null ;
      const outgoingGroupmessage = (messageData?.sender_id === user_id) && messageData?.recipient_id === null ;
      
      const isForThisChat = (
        (msgSender === normalizedRecipientId && msgRecipient === normalizedOwnId) ||
        (msgSender === normalizedOwnId && msgRecipient === normalizedRecipientId)
      );

 
      
      if (isForThisChat) {
        setGroupChat(false);
        setMessages(prev => mergeIncomingMessage(prev, messageData));
      } else if(incomingGroupMessaage || outgoingGroupmessage) {
        setGroupChat(true);
        setMessages(prev => mergeIncomingMessage(prev, messageData));
      }else{
         console.warn('🚫 Message not for this chat, ignoring');
         return;
      }
    };

    const handleTyping = (data) => {
      if (data.userId === recipientId || data.user_id === recipientId) {
        setIsTyping(true);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
        }, 3000);
      }
    };


    const handleStopTyping = (data) => {
      if (data.userId === recipientId || data.user_id === recipientId) {
        setIsTyping(false);
        clearTimeout(typingTimeoutRef.current);
      }
    };

    const handleUserOnline = (data) => {
      if (data.userId === recipientId || data.user_id === recipientId) {
        setOnlineStatus(true);
      }
    };

    const handleUserOffline = (data) => {
      if (data.userId === recipientId || data.user_id === recipientId) {
        setOnlineStatus(false);
      }
    };

    const handleMessageDelivered = (data) => {
      if (data.messageId) {
        setMessages(prev => prev.map(msg => 
          msg.id === data.messageId ? { ...msg, delivered: true } : msg
        ));
      }
    };


  
    socket.on('new_message', handleNewMessage);
    // socket.on('message', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);
    // socket.on('user_online', handleUserOnline);
    // socket.on('user_offline', handleUserOffline);
    // socket.on('message_delivered', handleMessageDelivered);

    return () => {
 
      socket.off('new_message', handleNewMessage);
      // socket.off('message', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
      // socket.off('user_online', handleUserOnline);
      // socket.off('user_offline', handleUserOffline);
      // socket.off('message_delivered', handleMessageDelivered);
      
      
      clearTimeout(typingTimeoutRef.current);
    };
  }, [initializeSocket]);

  const sendMessage = () => {
    if ((!newMessage.trim() && !selectedFile )|| !userJoined) {
      return;
    }

    const file = [selectedFile?.name, selectedFile]
    
    const messageData = {
      message_content:  selectedFile && !newMessage.trim() ? null : newMessage.trim(),
      own_id: chatType === 'human' ? parseInt(ownId) : user_id, 
      recipient_id: chatType === "human" ? parseInt(recipientId) : recipientId,
      type: 'human',
      file_packet: selectedFile ? file : [],
      client_message_id: createClientMessageId(),
      timestamp: new Date().toISOString(),
      isPending: true
    };
    setMessages(prev => [...prev, messageData]);
    dispatch(onMessageSend(messageData));
    onFileReset();
    setNewMessage('');

    socketInitialized.emit('stop_typing', { userId: ownId });
  };

  const handleTypingIndicator = () => {
    if (userJoined) {
      socketInitialized.emit('typing', { userId: ownId, targetUserId: recipientId });
      
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socketInitialized.emit('stop_typing', { userId: ownId, targetUserId: recipientId });
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    } else if (e.key !== 'Enter' && newMessage.trim()) {
      handleTypingIndicator();
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setNewMessage(value);
    if (value.trim()) {
      handleTypingIndicator();
    }
  };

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
    { errorMessage.message && (<p className="text-red-500 text-center flex-1">{errorMessage?.message}</p>)}
    {isLoading && <p className='text-center flex-1'>Loading messages...</p> }
     {!isLoading &&  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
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
            
            {messages?.map((message, index) => {
              let user;
              if(groupChat) {
                user = getUserFirstName(message.sender_name)
              };
              return <div
                key={index}
                className={`flex ${(message.sender_id === ownId) || (message.sender_id === user_id) ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex items-end space-x-2 max-w-xs sm:max-w-sm md:max-w-md">
                  {(message.sender_id !== ownId && !groupChat) && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                  {groupChat && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      {user}
                    </div>
                  )}
                <div className="flex flex-col">
                    <div
                      className={`px-4 py-2.5 rounded-2xl ${
                        message.sender_id === normalizeId(ownId)
                          ? 'bg-[#2255D7] text-white rounded-lg'
                          : 'bg-[#F3F4F6] text-[#151B25] rounded-lg'
                      } ${message.failed ? 'opacity-50 border border-red-300' : ''}`}
                    >
                     {( message?.message_content && !message?.file_data)&& <p className="text-sm leading-relaxed">{message.message_content}</p>}
                     { message?.file_data && <div className="text-sm leading-relaxed flex items-center gap-4 justify-between">
                        <div><File size={18} className="text-black ml-0.5" /></div>
                        <div>{message?.file_data[0]?.file_name}</div>
                        { (message.sender_id !== ownId) && (message.sender_id !== user_id) && <div 
                        className='cursor-pointer'
                        onClick={()=> 
                        handleFileDownLoad(message?.file_data[0].file_name, message?.file_data[0].file_url)} >
                          <CircleArrowDown size={18} className="text-black ml-0.5" />
                          </div>}
                      </div>
                      }
                    </div>
                    <div className={`flex items-center gap-1 mt-1 ${(message.sender_id === ownId ) || (message.sender_id === user_id) ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-xs text-gray-500">
                        {formatTime(message.timestamp)}
                      </span>
                      {(message.sender_id === ownId) || (message.sender_id === user_id) && (
                        <span className="text-xs text-gray-500">
                          {message.pending ? '⏳' : message.failed ? '❌' : message.delivered ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                  {(message.sender_id === ownId )  && (
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </div>
              </div>
            })}
            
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
      </div>}

      {/* Message Input */}
      <div className="p-4 border-t border-[#E5E7EB] bg-white flex-shrink-0">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <TextareaAutosize
              value={newMessage}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={userJoined ? "Type a message..." : "Connecting..."}
              disabled={!userJoined}
              className="w-full px-4 py-3 pl-16 pr-4 border-none bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200 disabled:cursor-not-allowed transition-all text-sm resize-none placeholder-gray-400"
              minRows={3}
              maxRows={4}
            />
            
            {/* Icons inside input */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <FilePicker disabled={!userJoined} picker={picker} />
              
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
            disabled={(!newMessage.trim() && !selectedFile) || !userJoined}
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
