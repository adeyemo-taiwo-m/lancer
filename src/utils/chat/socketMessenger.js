import { StatusManager } from './statusManager';
import { STATUS_MESSAGE_MAP } from './chatConstant';

/**
 * Handles socket message processing and routing for any chat type
 */
export class SocketMessageHandler {
  constructor(currentUserId, recipientId, assistantName, userName, chatType) {
    this.currentUserId = String(currentUserId);
    this.recipientId = String(recipientId);
    this.assistantName = assistantName;
    this.userName = userName;
    this.chatType = chatType;
    
    this.processedMessageIds = new Set();
    this.messageCallbacks = [];
    this.statusCallbacks = [];
    this.errorCallbacks = [];
    this.controlCallbacks = [];

    console.log('🔧 SocketMessageHandler initialized:', {
      currentUserId: this.currentUserId,
      recipientId: this.recipientId,
      chatType: this.chatType
    });
  }

  /**
   * Register callback for new messages
   */
  onMessage(callback) {
    this.messageCallbacks.push(callback);
  }

  /**
   * Register callback for status updates
   */
  onStatus(callback) {
    this.statusCallbacks.push(callback);
  }

  /**
   * Register callback for errors
   */
  onError(callback) {
    this.errorCallbacks.push(callback);
  }

  /**
   * Register callback for control instructions
   */
  onControl(callback) {
    this.controlCallbacks.push(callback);
  }

  /**
   * Determine if message is relevant to this chat
   */
  isRelevantMessage(data) {
    const senderStr = String(data.sender_id || '');
    const recipientStr = String(data.recipient_id || '');
    const senderTag = data.sender_tag;

    // Check if message involves this chat's recipient
    const involvesRecipient = 
      senderStr === this.recipientId || 
      recipientStr === this.recipientId ||
      senderStr.includes(this.recipientId) ||
      recipientStr.includes(this.recipientId);

    // Check if message involves current user
    const involvesUser = 
      senderStr === this.currentUserId || 
      recipientStr === this.currentUserId;

    // Check if it's an AI message
    const isAIMessage = 
      senderTag === 'ai' || 
      senderTag === 'sender_b';

    const isRelevant = (involvesRecipient || isAIMessage) && involvesUser;

    console.log('🔍 Message relevance check:', {
      senderStr,
      recipientStr,
      senderTag,
      involvesRecipient,
      involvesUser,
      isAIMessage,
      isRelevant
    });

    return isRelevant;
  }

  /**
   * Determine message type (user or ai)
   */
  determineMessageType(data) {
    const senderStr = String(data.sender_id || data.own_id || '');
    const senderTag = data.sender_tag;

    // AI messages
    if (senderTag === 'ai' || senderTag === 'sender_b') {
      return { type: 'ai', sender: this.assistantName };
    }

    // User messages
    if (senderTag === 'user' || senderTag === 'sender_a') {
      return { type: 'user', sender: this.userName };
    }

    // Check by sender ID
    if (senderStr === this.recipientId || senderStr.includes(this.recipientId.split('_')[0])) {
      return { type: 'ai', sender: this.assistantName };
    }

    if (senderStr === this.currentUserId) {
      return { type: 'user', sender: this.userName };
    }

    // Default to AI for assistant responses
    return { type: 'ai', sender: this.assistantName };
  }

  /**
   * Handle incoming message
   */
  handleNewMessage(data) {
    // Check relevance
    if (!this.isRelevantMessage(data)) {
      console.log('📭 Message not relevant to this chat, ignoring');
      return;
    }

    // Check for duplicates
    const messageId = data.id || data.message_id || `msg-${Date.now()}`;
    const uniqueId = `server-${messageId}`;

    if (this.processedMessageIds.has(uniqueId)) {
      console.log('🔄 Duplicate message detected, skipping:', uniqueId);
      return;
    }

    this.processedMessageIds.add(uniqueId);

    // Determine message type
    const { type, sender } = this.determineMessageType(data);

    // Format message
    const formattedMessage = {
      id: uniqueId,
      type: type,
      content: data.message_content,
      timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
      sender: sender,
      sender_id: data.sender_id,
      recipient_id: data.recipient_id,
      sender_tag: data.sender_tag,
      isStatus: false,
      serverId: messageId,
      // File data if present
      file: data.file_url ? {
        url: data.file_url,
        filename: data.filename,
        filetype: data.filetype,
        ext: data.ext,
        size_bytes: data.size_bytes
      } : null
    };

    console.log('✅ Formatted message:', formattedMessage);

    // Notify callbacks
    this.messageCallbacks.forEach(cb => cb(formattedMessage));
  }

  /**
   * Handle status update
   */
  handleStatusUpdate(data) {
    if (!data.update) {
      console.log('⚠️ Status update missing update field');
      return;
    }

    const statusMessage = StatusManager.createStatusMessage(data.update);
    
    if (!statusMessage) {
      console.log('⚠️ Unknown status key:', data.update);
      return;
    }

    console.log('📊 Status message created:', statusMessage);

    // Notify callbacks
    this.statusCallbacks.forEach(cb => cb(statusMessage));
  }

  /**
   * Handle control instruction
   */
  handleControlInstruction(data) {
    console.log('🎮 Control instruction:', data);

    if (data.command === 'error') {
      const errorMessage = data.data?.message || 'An error occurred';
      this.errorCallbacks.forEach(cb => cb(errorMessage));
    }

    // Notify control callbacks
    this.controlCallbacks.forEach(cb => cb(data));
  }

  /**
   * Clear processed message IDs (useful for reset)
   */
  clearProcessedIds() {
    this.processedMessageIds.clear();
  }

  /**
   * Update recipient ID (useful for dynamic chats)
   */
  updateRecipient(newRecipientId) {
    console.log('🔄 Updating recipient ID:', {
      old: this.recipientId,
      new: newRecipientId
    });
    this.recipientId = String(newRecipientId);
  }
}