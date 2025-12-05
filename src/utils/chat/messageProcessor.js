import { ASSISTANT_ID } from './chatConstant.js';

/**
 * HELPER: Simple hash function to create unique IDs from content.
 * This ensures that if the same message content arrives from two sources
 * (API history and Socket live), they generate the exact same ID.
 */
const generateHash = (str) => {
  let hash = 0;
  if (!str || str.length === 0) return hash;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

/**
 * Core message processing logic - handles message type determination,
 * filtering, formatting, and duplicate detection.
 */
export class MessageProcessor {
  constructor(currentUserId, assistantName = 'Client Assistant', userName = 'You') {
    this.currentUserId = String(currentUserId);
    this.assistantName = assistantName;
    this.userName = userName;
    this.processedMessageIds = new Set();
  }

  determineMessageType(messageData) {
    const senderStr = String(messageData.sender_id || messageData.own_id || 'unknown');
    const senderTag = messageData.sender_tag;

    if (senderTag === 'ai' || senderTag === 'sender_b') {
      return { type: 'ai', sender: this.assistantName };
    }
    if (senderTag === 'user' || senderTag === 'sender_a') {
      return { type: 'user', sender: this.userName };
    }

    if (senderStr === ASSISTANT_ID) {
      return { type: 'ai', sender: this.assistantName };
    }
    if (senderStr === this.currentUserId) {
      return { type: 'user', sender: this.userName };
    }

    return { type: 'ai', sender: this.assistantName };
  }

  isMessageProcessed(messageId) {
    return this.processedMessageIds.has(messageId);
  }

  markMessageProcessed(messageId) {
    this.processedMessageIds.add(messageId);
  }

  clearProcessedMessages() {
    this.processedMessageIds.clear();
  }

  /**
   * Format incoming message data into standardized message object
   */
  formatMessage(data) {
    const actualSenderId = data.sender_id || data.own_id;
    
    // FIXED: Deterministic ID Generation
    // 1. Use existing ID if available
    // 2. Fallback: Sender + Timestamp + Content Hash
    // 3. NEVER use Date.now() here, as it changes on every render/fetch
    let messageId = data.id;
    if (!messageId) {
        const contentHash = generateHash(data.message_content || '');
        const timeKey = data.timestamp || 'no-time';
        messageId = `${actualSenderId}-${timeKey}-${contentHash}`;
    }

    if (this.isMessageProcessed(messageId)) {
      return null; // Deduplication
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

  formatFileMessage(fileData) {
    // FIXED: Hash based on filename + size
    const fileHash = generateHash((fileData.filename || '') + (fileData.size_bytes || ''));
    const messageId = `file-${fileData.sender_id}-${fileHash}`;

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
      timestamp: new Date(fileData.timestamp || Date.now()),
      sender: senderName,
      isStatus: false,
      isFile: true,
      fileUrl: fileData.file_url,
      filename: fileData.filename,
      filetype: fileData.filetype,
      size_bytes: fileData.size_bytes
    };
  }

  formatChatHistory(historyArray) {
    if (!Array.isArray(historyArray)) return [];

    // Reset cache for a fresh history load, BUT the component 
    // must handle merging logic to prevent overwriting live messages.
    this.clearProcessedMessages();

    const formattedMessages = historyArray.map((msg, index) => {
      const { type: messageType, sender: senderName } = this.determineMessageType({
        sender_id: msg.sender_id,
        recipient_id: msg.recipient_id,
        sender_tag: msg.sender_tag,
        own_id: msg.own_id
      });

      // FIXED: Ensure history IDs match formatMessage IDs
      let messageId = msg.id;
      if (!messageId) {
          const contentHash = generateHash(msg.message_content || '');
          const timeKey = msg.timestamp || 'no-time';
          messageId = `${msg.sender_id || msg.own_id}-${timeKey}-${contentHash}`;
      }

      this.markMessageProcessed(messageId);

      return {
        id: messageId,
        type: messageType,
        content: msg.message_content,
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
        sender: senderName,
        sender_id: msg.sender_id,
        recipient_id: msg.recipient_id,
        sender_tag: msg.sender_tag,
        isStatus: false,
        isFile: !!msg.file_url,
        fileUrl: msg.file_url,
        filename: msg.filename,
        size_bytes: msg.size_bytes
      };
    });

    return formattedMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }
}