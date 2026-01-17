import { useEffect, useRef, useCallback, useState } from 'react';
import { SocketMessageHandler } from '../utils/chat/socketMessenger';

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
  
  // STATE 1: Is the handler class initialized?
  const [isHandlerReady, setIsHandlerReady] = useState(false);
  
  // STATE 2: Is the socket actually connected? (Crucial for UI updates)
  const [isConnected, setIsConnected] = useState(socket?.connected || false);

  const onMessageRef = useRef(onMessage);
  const onStatusUpdateRef = useRef(onStatusUpdate);
  const onErrorRef = useRef(onError);

  // Keep refs updated
  useEffect(() => {
    onMessageRef.current = onMessage;
    onStatusUpdateRef.current = onStatusUpdate;
    onErrorRef.current = onError;
  }, [onMessage, onStatusUpdate, onError]);

  // 1. Initialize handler
  useEffect(() => {
    if (!currentUserId || !recipientId) return;

    handlerRef.current = new SocketMessageHandler(
      currentUserId,
      recipientId,
      assistantName,
      userName,
      chatType
    );

    if (onMessage) handlerRef.current.onMessage((msg) => onMessageRef.current?.(msg));
    if (onStatusUpdate) handlerRef.current.onStatus((status) => onStatusUpdateRef.current?.(status));
    if (onError) handlerRef.current.onError((error) => onErrorRef.current?.(error));

    setIsHandlerReady(true);

    return () => {
      handlerRef.current = null;
      setIsHandlerReady(false);
    };
  }, [currentUserId, recipientId, chatType, assistantName, userName]);

  // 2. Setup socket listeners
  useEffect(() => {
    if (!socket || !isHandlerReady || !handlerRef.current) return;

    const handleConnect = () => {
      console.log(`✅ Socket connected for ${chatType}`);
      setIsConnected(true); // Force React to re-render
      onConnected?.();
    };

    const handleDisconnect = () => {
      console.log(`❌ Socket disconnected for ${chatType}`);
      setIsConnected(false); // Force React to re-render
      onDisconnected?.();
    };

    const handleConnectError = (error) => {
      console.error(`❌ Connection error:`, error);
      setIsConnected(false);
      onError?.('Connection error. Please try refreshing.');
    };

    const handleNewMessage = (data, callback) => {
      handlerRef.current?.handleNewMessage(data);
      if (callback) callback();
    };

    const handleStatusUpdate = (data, callback) => {
      handlerRef.current?.handleStatusUpdate(data);
      if (callback) callback();
    };

    const handleControlInstruction = (data, callback) => {
      handlerRef.current?.handleControlInstruction(data);
      if (callback) callback();
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('new_message', handleNewMessage);
    socket.on('status_update', handleStatusUpdate);
    socket.on('control_instruction', handleControlInstruction);

    // CRITICAL: Sync state immediately on mount if already connected
    if (socket.connected) {
      setIsConnected(true);
      onConnected?.(); // Ensure component knows we are ready
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('new_message', handleNewMessage);
      socket.off('status_update', handleStatusUpdate);
      socket.off('control_instruction', handleControlInstruction);
    };
  }, [socket, isHandlerReady, chatType, onConnected, onDisconnected, onError]);

  // Send message function
  const sendMessage = useCallback((content, customRecipientId = null) => {
    console.log(content, customRecipientId);
    if (!socket || !currentUserId) return;

    const targetRecipientId = customRecipientId || recipientId;
    const messagePayload = {
      message_content: content,
      own_id: parseInt(currentUserId),
      recipient_id: targetRecipientId,
      chat_type: chatType,
      ...additionalData
    };

    socket.emit('send_message', messagePayload);
  }, [socket, currentUserId, recipientId, chatType, additionalData]);

  return {
    sendMessage,
    handler: handlerRef.current,
    // Now this relies on REACTIVE state, not just the object property
    isReady: isHandlerReady && isConnected 
  };
};