import { useEffect, useRef, useCallback } from 'react';
import { SocketMessageHandler } from '../utils/chat/socketMessenger';
import { StatusManager } from '../utils/chat/statusManager';

/**
 * Custom hook for managing chat socket connections and message handling
 * Works with any chat type (client_assistant, project_manager, etc.)
 * 
 * @param {Object} socket - Socket.io instance
 * @param {Object} config - Configuration object
 * @param {string} config.currentUserId - Current user's ID
 * @param {string} config.recipientId - Recipient ID (e.g., 'client_assistant', 'project_manager_123')
 * @param {string} config.chatType - Chat type ('client_assistant', 'project_manager', etc.)
 * @param {string} config.assistantName - Display name for assistant
 * @param {string} config.userName - Display name for current user
 * @param {Function} config.onMessage - Callback when message received
 * @param {Function} config.onStatusUpdate - Callback when status updates
 * @param {Function} config.onError - Callback when error occurs
 * @param {Function} config.onConnected - Callback when socket connects
 * @param {Function} config.onDisconnected - Callback when socket disconnects
 * @param {Object} config.additionalData - Additional data to include in messages (e.g., projectId)
 */
export const useChatSocket = (socket, {
  currentUserId,
  recipientId,
  chatType = 'client_assistant',
  assistantName = 'Assistant',
  userName = 'You',
  onMessage,
  onStatusUpdate,
  onError,
  onConnected,
  onDisconnected,
  additionalData = {}
}) => {
  const handlerRef = useRef(null);
  const listenersAttachedRef = useRef(false);
  
  // ✅ Store callbacks in refs to prevent re-renders from causing listener re-attachment
  const onMessageRef = useRef(onMessage);
  const onStatusUpdateRef = useRef(onStatusUpdate);
  const onErrorRef = useRef(onError);
  const onConnectedRef = useRef(onConnected);
  const onDisconnectedRef = useRef(onDisconnected);

  // Keep refs updated to avoid stale closures
  useEffect(() => {
    onMessageRef.current = onMessage;
    onStatusUpdateRef.current = onStatusUpdate;
    onErrorRef.current = onError;
    onConnectedRef.current = onConnected;
    onDisconnectedRef.current = onDisconnected;
  }, [onMessage, onStatusUpdate, onError, onConnected, onDisconnected]);

  // Initialize handler
  useEffect(() => {
    if (!currentUserId || !recipientId) {
      console.warn('useChatSocket: missing currentUserId or recipientId');
      return;
    }

    console.log(`🔧 Initializing chat handler for ${chatType}:`, {
      currentUserId,
      recipientId,
      chatType
    });

    handlerRef.current = new SocketMessageHandler(
      currentUserId,
      recipientId,
      assistantName,
      userName,
      chatType
    );

    // Register callbacks
    if (onMessage) {
      handlerRef.current.onMessage((msg) => onMessageRef.current?.(msg));
    }
    if (onStatusUpdate) {
      handlerRef.current.onStatus((status) => onStatusUpdateRef.current?.(status));
    }
    if (onError) {
      handlerRef.current.onError((error) => onErrorRef.current?.(error));
    }

    return () => {
      console.log(`🧹 Cleaning up chat handler for ${chatType}`);
      handlerRef.current = null;
    };
  }, [currentUserId, recipientId, chatType, assistantName, userName]);

  // Setup socket listeners - only attach once
  useEffect(() => {
    if (!socket || !handlerRef.current || listenersAttachedRef.current) {
      if (!socket) console.warn('useChatSocket: socket not ready');
      if (!handlerRef.current) console.warn('useChatSocket: handler not ready');
      if (listenersAttachedRef.current) console.log(`useChatSocket: listeners already attached for ${chatType}`);
      return;
    }

    // Check if socket is actually connected
    if (!socket.connected) {
      console.warn(`useChatSocket: socket not connected yet for ${chatType}`);
    }

    console.log(`🔌 Setting up socket listeners for ${chatType}`);

    const handleConnect = () => {
      console.log(`✅ Socket connected for ${chatType}`);
      onConnectedRef.current?.();
    };

    const handleDisconnect = () => {
      console.log(`❌ Socket disconnected for ${chatType}`);
      onDisconnectedRef.current?.();
    };

    const handleConnectError = (error) => {
      console.error(`❌ Socket connection error for ${chatType}:`, error);
      onErrorRef.current?.('Connection error. Please try refreshing the page.');
    };

    const handleNewMessage = (data, callback) => {
      console.log(`📨 New message for ${chatType}:`, data);
      handlerRef.current?.handleNewMessage(data);
      if (callback) callback();
    };

    const handleStatusUpdate = (data, callback) => {
      console.log(`📊 Status update for ${chatType}:`, data);
      handlerRef.current?.handleStatusUpdate(data);
      if (callback) callback();
    };

    const handleControlInstruction = (data, callback) => {
      console.log(`🎮 Control instruction for ${chatType}:`, data);
      handlerRef.current?.handleControlInstruction(data);
      if (callback) callback();
    };

    // Register socket listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('new_message', handleNewMessage);
    socket.on('status_update', handleStatusUpdate);
    socket.on('control_instruction', handleControlInstruction);

    // Mark listeners as attached
    listenersAttachedRef.current = true;

    // If socket is already connected, trigger onConnected immediately
    if (socket.connected) {
      console.log(`✅ Socket already connected for ${chatType}`);
      onConnectedRef.current?.();
    }

    return () => {
      console.log(`🧹 Removing socket listeners for ${chatType}`);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('new_message', handleNewMessage);
      socket.off('status_update', handleStatusUpdate);
      socket.off('control_instruction', handleControlInstruction);
      
      // Reset the flag so listeners can be re-attached if component re-mounts
      listenersAttachedRef.current = false;
    };
  }, [socket, chatType]); // ✅ Removed onConnected, onDisconnected, onError from deps

  // Send message function
  const sendMessage = useCallback((content, customRecipientId = null) => {
    if (!socket || !currentUserId) {
      console.error('Cannot send message: socket or userId not available');
      return;
    }

    const targetRecipientId = customRecipientId || recipientId;

    const messagePayload = {
      message_content: content,
      own_id: parseInt(currentUserId),
      recipient_id: targetRecipientId,
      chat_type: chatType,
      ...additionalData // Include any additional data (e.g., project_id)
    };

    console.log('📤 Sending message:', messagePayload);

    socket.emit('send_message', messagePayload, (ack) => {
      console.log('✅ Message acknowledged:', ack);
    });
  }, [socket, currentUserId, recipientId, chatType, additionalData]);

  // Send file function
  const sendFile = useCallback(async (file, metadata = {}) => {
    if (!socket || !currentUserId || !recipientId) {
      throw new Error('Cannot send file: missing socket, userId, or recipientId');
    }

    console.log('📤 Sending file:', file.name);

    // This would typically use your sendFileToUser utility
    // For now, return a promise that resolves when file is sent
    return new Promise((resolve, reject) => {
      // Your file upload logic here
      // Example: sendFileToUser(recipientId, file, [chatType], { chat_type: chatType, ...metadata })
      resolve({ success: true });
    });
  }, [socket, currentUserId, recipientId, chatType]);

  return {
    sendMessage,
    sendFile,
    handler: handlerRef.current,
    isReady: !!handlerRef.current
  };
};