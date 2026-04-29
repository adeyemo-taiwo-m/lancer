

export const CHAT_TYPES = {
  CLIENT_ASSISTANT: 'client_assistant',
  PROJECT_MANAGER: 'project_manager',
  SUPPORT: 'support',
  GENERAL: 'general'
};

export const ASSISTANT_IDS = {
  CLIENT_ASSISTANT: 'client_assistant',
  PROJECT_MANAGER: 'project_manager',
  SUPPORT: 'support_assistant',
  GENERAL: 'general_assistant'
};

/**
 * Helper to generate project manager ID
 */
export const getProjectManagerId = (projectId) => {
  return `project_manager_${projectId}`;
};

/**
 * Helper to get recipient ID based on chat type
 */
export const getRecipientId = (chatType, additionalData = {}) => {
  switch (chatType) {
    case CHAT_TYPES.CLIENT_ASSISTANT:
      return ASSISTANT_IDS.CLIENT_ASSISTANT;
    
    case CHAT_TYPES.PROJECT_MANAGER:
      return additionalData.projectId 
        ? getProjectManagerId(additionalData.projectId)
        : null;
    
    case CHAT_TYPES.SUPPORT:
      return ASSISTANT_IDS.SUPPORT;
    
    case CHAT_TYPES.GENERAL:
      return ASSISTANT_IDS.GENERAL;
    
    default:
      console.warn('Unknown chat type:', chatType);
      return null;
  }
};

/**
 * Status message mapping
 */
export const STATUS_MESSAGE_MAP = {
  'initializing': 'Setting up your AI assistant...',
  'connecting': 'Connecting to AI services...',
  'processing': 'Processing your request...',
  'generating': 'Generating response...',
  'uploading': 'Uploading files...',
  'analyzing': 'Analyzing your project...',
  'creating': 'Creating project structure...',
  'updating': 'Updating project details...'
};

/**
 * Assistant display names
 */
export const ASSISTANT_NAMES = {
  [CHAT_TYPES.CLIENT_ASSISTANT]: 'Client Assistant',
  [CHAT_TYPES.PROJECT_MANAGER]: 'Project Manager',
  [CHAT_TYPES.SUPPORT]: 'Support Assistant',
  [CHAT_TYPES.GENERAL]: 'General Assistant'
};

export const ASSISTANT_ID = ASSISTANT_IDS.CLIENT_ASSISTANT;
export const PROJECTMANAGER_ID = ASSISTANT_IDS.PROJECT_MANAGER;

/**
 * Get assistant name for chat type
 * 
 */
export const getAssistantName = (chatType) => {
  return ASSISTANT_NAMES[chatType] || 'Assistant';
};