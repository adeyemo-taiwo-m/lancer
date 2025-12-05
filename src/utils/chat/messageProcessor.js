
import { ASSISTANT_ID } from './chatConstant.js';

/**
 * Core message processing logic - handles message type determination,
 * filtering, formatting, and duplicate detection
 */
export class MessageProcessor {
  constructor(currentUserId, assistantName = 'Client Assistant', userName = 'You') {
    this.currentUserId = String(currentUserId);
    this.assistantName = assistantName;
    this.userName = userName;
    this.processedMessageIds = new Set();
  }

  /**
   * Determines if a message is from AI or user
   * Priority: sender_tag > sender_id comparison
   */
  determineMessageType(messageData) {
    const senderStr = String(messageData.sender_id || messageData.own_id || 'unknown');
    const senderTag = messageData.sender_tag;

    // Priority 1: Check explicit tags
    if (senderTag === 'ai' || senderTag === 'sender_b') {
      return { type: 'ai', sender: this.assistantName };
    }
    if (senderTag === 'user' || senderTag === 'sender_a') {
      return { type: 'user', sender: this.userName };
    }

    // Priority 2: Check sender ID
    if (senderStr === ASSISTANT_ID) {
      return { type: 'ai', sender: this.assistantName };
    }
    if (senderStr === this.currentUserId) {
      return { type: 'user', sender: this.userName };
    }

    // Default: Assume AI
    console.warn('Could not determine message type, defaulting to AI', messageData);
    return { type: 'ai', sender: this.assistantName };
  }

  /**
   * Creates a filter function for messages belonging to this chat
   */
  createMessageFilter(assistantId = ASSISTANT_ID) {
    return (messageData) => {
      if (!messageData || !this.currentUserId) return false;

      const { own_id, recipient_id, sender_tag, sender_id } = messageData;
      const currentUserStr = this.currentUserId;
      const senderStr = String(sender_id || own_id);
      const recipientStr = String(recipient_id);

      const isUserToAssistant = senderStr === currentUserStr && recipientStr === assistantId;
      const isAssistantToUser = senderStr === assistantId && recipientStr === currentUserStr;
      const isAIFromAssistant = sender_tag === 'ai' && (senderStr === assistantId || recipientStr === currentUserStr);

      return isUserToAssistant || isAssistantToUser || isAIFromAssistant;
    };
  }

  /**
   * Check if message was already processed (prevents duplicates)
   */
  isMessageProcessed(messageId) {
    return this.processedMessageIds.has(messageId);
  }

  /**
   * Mark message as processed
   */
  markMessageProcessed(messageId) {
    this.processedMessageIds.add(messageId);
  }

  /**
   * Clear all processed message IDs
   */
  clearProcessedMessages() {
    this.processedMessageIds.clear();
  }

  /**
   * Format incoming message data into standardized message object
   * Returns null if already processed
   */
  formatMessage(data) {
    const actualSenderId = data.sender_id || data.own_id;
    const messageId = data.id || `\${actualSenderId}-\${data.timestamp}-\${Date.now()}`;

    if (this.isMessageProcessed(messageId)) {
      return null; // Already processed
    }

    this.markMessageProcessed(messageId);

    const { type: messageType, sender: senderName } = this.determineMessageType({
      sender_id: actualSenderId,
      recipient_id: data.recipient_id,
      sender_tag: data.sender_tag
    });

    return {
      id: messageId,
      type: messageType,
      content: data.message_content,
      timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
      sender: senderName,
      sender_id: actualSenderId,
      recipient_id: data.recipient_id,
      sender_tag: data.sender_tag,
      isStatus: false,
      fileUrl: data.file_url,
      filename: data.filename
    };
  }

  /**
   * Format file message data
   */
  formatFileMessage(fileData) {
    const messageId = `file-\${fileData.sender_id}-\${Date.now()}`;

    if (this.isMessageProcessed(messageId)) {
      return null;
    }

    this.markMessageProcessed(messageId);

    const { type: messageType, sender: senderName } = this.determineMessageType({
      sender_id: fileData.sender_id,
      sender_tag: 'ai'
    });

    return {
      id: messageId,
      type: messageType,
      content: `${fileData.filename}`,
      timestamp: new Date(fileData.timestamp),
      sender: senderName,
      isStatus: false,
      isFile: true,
      fileUrl: fileData.file_url,
      filename: fileData.filename,
      filetype: fileData.filetype,
      size_bytes: fileData.size_bytes
    };
  }

  /**
   * Format chat history for display
   */
  formatChatHistory(historyArray) {
    if (!Array.isArray(historyArray)) return [];

    this.clearProcessedMessages();

    const formattedMessages = historyArray.map((msg, index) => {
      const { type: messageType, sender: senderName } = this.determineMessageType({
        sender_id: msg.sender_id,
        recipient_id: msg.recipient_id,
        sender_tag: msg.sender_tag,
        own_id: msg.own_id
      });

      const messageId = msg.id || `history-\${index}`;
      this.markMessageProcessed(messageId);

      return {
        id: messageId,
        type: messageType,
        content: msg.message_content,
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
        sender: senderName,
        isStatus: false,
        fileUrl: msg.file_url,
        filename: msg.filename
      };
    });

    return formattedMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }
}

