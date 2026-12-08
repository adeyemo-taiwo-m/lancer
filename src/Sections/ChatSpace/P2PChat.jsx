// hooks/useP2PChat.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { API_URL , socket} from '../../Components/socket';
import {
  createClientMessageId,
  mergeHistoryWithPendingMessages,
  mergeIncomingMessage
} from '../../utils/chat/messageIdentity';

const useP2PChat = (recipientId) => {
    
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(socket.connected);
  
  // Use ref to track if we've already fetched history for this recipient
  const hasFetchedHistory = useRef(false);
  const currentRecipientId = useRef(recipientId);

  // Get current user ID from localStorage
  const getCurrentUserId = useCallback(() => {
    const userId = localStorage.getItem('user_id');
    return userId ? parseInt(userId) : null;
  }, []);

  // Fetch chat history from API
  const fetchChatHistory = useCallback(async () => {
    if (!recipientId || hasFetchedHistory.current) return;
    
    const currentUserId = getCurrentUserId();
    if (!currentUserId) {
      setError('User not authenticated');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const Base_api = API_URL;
      const response = await fetch(`${Base_api}/api/chat?chat_type=human&own_id=${currentUserId}&recipient_id=${recipientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_jwt')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        
        // Handle successful response - expecting message_history
        if (data.message_history && Array.isArray(data.message_history)) {
          setMessages(currentMessages =>
            mergeHistoryWithPendingMessages(data.message_history, currentMessages)
          );
        } else {
          // If no message history or empty array, start with empty messages
          setMessages(currentMessages =>
            mergeHistoryWithPendingMessages([], currentMessages)
          );
        }
        hasFetchedHistory.current = true;
      } else {
        // Handle error response
        const errorData = await response.json();
        setError(errorData.error_message || 'Failed to fetch chat history');
      }
    } catch (err) {
      console.error('Error fetching chat history:', err);
      setError('Network error while fetching chat history');
    } finally {
      setIsLoading(false);
    }
  }, [recipientId, getCurrentUserId]);

  // Handle incoming messages from socket
  const handleNewMessage = useCallback((messageData) => {
    const { message_content, sender_tag, own_id, sender_id, recipient_id } = messageData;
    const currentUserId = getCurrentUserId();
    const messageSenderId = own_id ?? sender_id;
    
    // Only add message if it's relevant to current chat
    // Check if message is either from recipient to us, or from us to recipient
    if (
     (String(messageSenderId) === String(recipientId) && String(recipient_id) === String(currentUserId)) ||
     (String(messageSenderId) === String(currentUserId) && String(recipient_id) === String(recipientId))
    ) {
      const newMessage = {
        id: messageData.id || Date.now() + Math.random(), // Generate unique ID
        message_content,
        sender_tag,
        own_id: messageSenderId,
        recipient_id,
        timestamp: new Date().toISOString(),
        isOwn: String(messageSenderId) === String(currentUserId),
        client_message_id: messageData.client_message_id
      };

      setMessages(prev => mergeIncomingMessage(prev, newMessage));
    }
  }, [recipientId, getCurrentUserId]);

  // Send message function
  const sendMessage = useCallback((messageContent) => {
    const currentUserId = getCurrentUserId();
    
    if (!currentUserId) {
      setError('User not authenticated');
      return false;
    }

    if (!recipientId) {
      setError('No recipient specified');
      return false;
    }

    if (!messageContent.trim()) {
      setError('Message cannot be empty');
      return false;
    }

    if (!socket.connected) {
      setError('Not connected to chat server');
      return false;
    }

    try {
      // Prepare message data according to documentation
      const messageData = {
        message_content: messageContent.trim(),
        own_id: currentUserId, // Integer format as required
        recipient_id: recipientId, // Integer for human-to-human chat
        client_message_id: createClientMessageId()
      };

      // Emit message to server
      socket.emit('send_message', messageData);

      // Add message to local state immediately for instant feedback
      const localMessage = {
        id: Date.now() + Math.random(),
        message_content: messageContent.trim(),
        sender_tag: currentUserId,
        own_id: currentUserId,
        recipient_id: recipientId,
        timestamp: new Date().toISOString(),
        isOwn: true,
        isPending: true, // Mark as pending until confirmed by server
        client_message_id: messageData.client_message_id
      };

      setMessages(prev => [...prev, localMessage]);
      setError(null);
      return true;

    } catch (err) {
      console.error('Error sending message:', err);
      setError('Failed to send message');
      return false;
    }
  }, [recipientId, getCurrentUserId]);

  // Handle connection status changes
  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  // Set up socket listeners and fetch history when recipient changes
  useEffect(() => {
    if (!recipientId) return;

    // Reset state when recipient changes
    if (currentRecipientId.current !== recipientId) {
      setMessages([]);
      setError(null);
      hasFetchedHistory.current = false;
      currentRecipientId.current = recipientId;
    }

    // Fetch chat history
    fetchChatHistory();

    // Set up socket listener for new messages
    socket.on('new_message', handleNewMessage);

    // Cleanup function
    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [recipientId, fetchChatHistory, handleNewMessage]);

  // Retry fetch function for error recovery
  const retryFetchHistory = useCallback(() => {
    hasFetchedHistory.current = false;
    fetchChatHistory();
  }, [fetchChatHistory]);

  // Clear error function
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // Core data
    messages,
    recipientId,
    
    // States
    isLoading,
    error,
    isConnected,
    
    // Actions
    sendMessage,
    retryFetchHistory,
    clearError,
    
    // Computed values
    messageCount: messages.length,
    hasMessages: messages.length > 0,
  };
};

export default useP2PChat;
