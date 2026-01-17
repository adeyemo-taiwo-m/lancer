//const statusManager = `// statusManager.js
import { STATUS_MESSAGE_MAP } from '../chat/chatConstant';

/**
 * Manages status messages lifecycle - creation, completion, and cleanup
 */
export class StatusManager {
  /**
   * Create a new status message
   */
  static createStatusMessage(statusKey) {
    const customMessage = STATUS_MESSAGE_MAP[statusKey];
    if (!customMessage) {
      console.warn('Unknown status key:', statusKey);
      return null;
    }

    return {
      id: `status-${Date.now()}-${Math.random()}`,
      type: 'status',
      content: customMessage,
      timestamp: new Date().toISOString(),
      sender: 'System',
      sender_id: 'status',
      isStatus: true,
      isComplete: false,
      startedAt: new Date().toISOString()
    };
  }

  /**
   * Mark the last incomplete status message as complete
   */
  static markLastStatusComplete(messages) {
    console.log(messages)
    const lastStatusIndex = messages?.reduceRight((acc, msg, idx) => {
      console.log(msg, acc, idx)
      if (acc === -1 && msg.isStatus && !msg.isComplete) return idx;
      return acc;
    }, -1);

    if (lastStatusIndex === -1) return messages;

    const updated = [...messages];
    updated[lastStatusIndex] = {
      ...updated[lastStatusIndex],
      isComplete: true,
      completedAt: new Date().toISOString()
    };
    return updated;
  }

  /**
   * Mark all incomplete status messages as complete
   */
  static clearAllIncompleteStatuses(messages) {
    return messages.map(msg =>
      msg.isStatus && !msg.isComplete
        ? { ...msg, isComplete: true, completedAt: new Date().toISOString() }
        : msg
    );
  }

  /**
   * Remove all status messages (useful for cleanup)
   */
  static removeAllStatusMessages(messages) {
    return messages.filter(msg => !msg.isStatus);
  }

  /**
   * Get all incomplete status messages
   */
  static getIncompleteStatuses(messages) {
    return messages.filter(msg => msg.isStatus && !msg.isComplete);
  }
};