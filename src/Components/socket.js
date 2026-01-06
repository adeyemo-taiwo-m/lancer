
import { io } from "socket.io-client";

export const API_URL = import.meta.env.VITE_API_URL;

// Track connection state
let isConnected = false;
let userJoined = false;
let connectionPromise = null;
let isConnecting = false;
export let socket;

// FIXED: Function to create socket instance (called only once)
const createSocket = () => {
  // if (socket) {
  //   console.log('⚠️ Socket already exists, reusing instance');
  //   return socket;
  // }

  console.log('🏗️ Creating new socket instance');
  const newConnection = io(API_URL, {
    autoConnect: false,
    path: "/socket.io/",
    transports: ['websocket', 'polling'],
    timeout: 30000,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    
    auth: (cb) => {
      const token = localStorage.getItem('access_jwt') || localStorage.getItem('access_token');
      const userId = localStorage.getItem('user_id');
      
      console.log('🔐 Socket auth callback - Token:', token ? 'Present' : 'Missing', 'UserId:', userId);
      
      cb({
        token: token,
        user_id: userId
      });
    }
  });

  setupBaseHandlers();
  
  return newConnection;
};

// Function to get user ID
const getUserData = () => {
  const userId = localStorage.getItem('user_id');
  return userId;
};

// FIXED: Function to join user's room with proper error handling
const joinUserRoom = () => {
<<<<<<< HEAD
  const userId = getUserData();
  if(userId && isConnected){
  const roomData = {
    room_name: String(userId),
    user: parseInt(userId)
  };
  const clientSocket = initializeSocket();
  clientSocket.emit('join', roomData);
  }
=======
  const userId = localStorage.getItem('user_id');
  
  // Combined safety checks
  if (!userId || !socket?.connected) return false;
  if (userJoined) return true;

  // Emit join event
  socket.emit('join', { room_name: String(userId), user: parseInt(userId) }, (response) => {
    if (response?.success) {
      userJoined = true;
      // Manually trigger 'joined' listeners to update UI/Redux
      socket.listeners('joined').forEach(fn => fn(response));
    }
  });
  
  // Optimistic fallback: mark as joined after 2s if server doesn't respond
  setTimeout(() => { if (!userJoined) userJoined = true; }, 2000);
  
  return true;
>>>>>>> 48d90d98bc6ad53b114d228789e3ddf647378e0b
};

// FIXED: Setup base handlers with proper room joining
const setupBaseHandlers = () => {
  if (!socket) return;

  socket.removeAllListeners('connect');
  socket.removeAllListeners('disconnect');
  socket.removeAllListeners('connect_error');
  socket.removeAllListeners('reconnect');
  socket.removeAllListeners('joined');
  socket.removeAllListeners('join_error');
  socket.removeAllListeners('reconnecting');

  socket.on('disconnect', (reason) => {
    console.log('❌ Disconnected from server:', reason);
    isConnected = false;
    userJoined = false;
    isConnecting = false;
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Connection error:', error);
    isConnected = false;
    isConnecting = false;
    connectionPromise = null;
  });

    socket.on('reconnecting', () => {
        console.log('🔌 Reconnection attempt started...');
        isConnecting = true; // Crucial: Set this flag
        isConnected = false;
        userJoined = false;
    });


socket.on('reconnect', () => {
    console.log('🔄 Reconnected to server');
    isConnected = true;
    isConnecting = false; // Connection is successful
    userJoined = false; // Must rejoin room
    if(isConnected){
      joinUserRoom()
    }
});
  socket.on('join_error', (error) => {
    console.error('❌ Error joining room:', error);
    userJoined = false;
    
    // Retry once after 1 second
    setTimeout(() => {
      console.log('🔄 Retrying room join...');
      joinUserRoom();
    }, 1000);
  });
};

// FIXED: Initialize socket connection with better promise handling
export const initializeSocket = () => {
  if(socket) return socket;
  socket = createSocket();
  return socket;
};

    
//     //   // const connectTimeout = setTimeout(() => {
//     //   //   console.error('❌ Socket connection timeout after 15s');
//     //   //   isConnecting = false;
//     //   //   connectionPromise = null;
//     //   //   promiseReject(new Error('Socket connection timeout'));
//     //   // }, 15000);
      
//     //   const onConnect = () => {
//     //     console.log('✅ Socket connect event fired in promise handler');
        
//     //     // FIXED: Wait for room join before resolving
//     //     const checkJoined = setInterval(() => {
//     //       if (userJoined) {
//     //         clearInterval(checkJoined);
//     //         clearTimeout(connectTimeout);
//     //         socket.off('connect');
//     //         socket.off('connect_error');
//     //         isConnecting = false;
//     //         console.log('✅ Socket initialized and room joined - ready for messages');
//     //         promiseResolve();
//     //       }
//     //     }, 100);
        
//     //     // Timeout for room join
//     //     // setTimeout(() => {
//     //     //   // clearInterval(checkJoined);
//     //     //   if (!userJoined) {
//     //     //     console.warn('⚠️ Room join taking too long, resolving anyway');
//     //     //     clearTimeout(connectTimeout);
//     //     //     socket.off('connect', onConnect);
//     //     //     socket.off('connect_error', onConnectError);
//     //     //     isConnecting = false;
//     //     //     connectionPromise = null;
//     //     //     promiseResolve();
//     //     //   }
//     //     // }, 3000);
//     //   };
      
//     //   const onConnectError = (error) => {
//     //     console.error('❌ Socket connect_error in promise handler:', error);
//     //     // clearTimeout(connectTimeout);
//     //     socket.off('connect', onConnect);
//     //     socket.off('connect_error', onConnectError);
//     //     isConnecting = false;
//     //     connectionPromise = null;
//     //     promiseReject(error);
//     //   };
      
//     //   // socket.once('connect', onConnect);
//     //   // socket.once('connect_error', onConnectError);
      
//     //   if (!socket.connected) {
//     //     console.log('🔌 Calling socket.connect()');
//     //     socket.connect();
//     //   } else {
//     //     console.log('🔄 Socket already connected, triggering handler');
//     //     onConnect();
//     //   }
//     // });
    
//     // connectionPromise.then(resolve).catch(reject);
//   });
//  for connection establishment
export function onsocketeConnection(handleConnection){
  return socket.on('connect', handleConnection);
}

export function onsocketDisonnection(handleDisconnection){
  return socket.on('disconnect', handleDisconnection);
}

export function onsocketConnectionError(handleerrorConnection){
  return socket.on('connect_error', handleerrorConnection);
}

//for Reconnection establishment
export function handleReonnect(handleReconnection){
  return socket.on('re-connect', handleReconnection);
}

// method define here re used for clean up
export function handleoffConnect(handlecloseConnection){
  return socket.off('connect', handlecloseConnection);
}
export function handleoffDisconnect(handlecloseConnection){
  return socket.off('disconnect', handlecloseConnection);
}
export function handleoffRconnect(handlecloseReconnection){
  return socket.off('re-connect', handlecloseReconnection);
}

export const onNewMessage =(message_content, sender_tag, own_id, recipient_id)=>{
  return initializeSocket().on('new_message', {message_content, sender_tag,own_id,recipient_id} );
}
// Ai intsruction
export const onInstructionControl = (command, data)=>{
  return initializeSocket().on('control_instruction', {command, data});
}

export const onNotification = (message, sender, type, anc)=>{
  return initializeSocket().on('notification', {message, sender, type, anc});
}

export const onStatusUpdate = (update)=>{
  return initializeSocket().on('status_update', {update});
}

export const onSendMessage = (message_content ,own_id, recipient_id)=>{
  return initializeSocket().on('send_message', {message_content, own_id, recipient_id});
}



// Connection status
export const getConnectionStatus = () => ({
  isConnected,
  userJoined,
  isConnecting,
  socketId: socket?.id || null
});


export const disconnectSocket = () => {
  isConnected = false;
  userJoined = false;
  isConnecting = false;
  connectionPromise = null;
};

// Connection status checks
export const isSocketConnected = () => socket?.connected && isConnected;
export const isSocketConnecting = () => isConnecting;
export const hasJoinedRoom = () => userJoined;

// Get socket instance (for event listeners in components)
// export const getSocket = () => {
//   if (!socket) {
//     createSocket();
//   }
//   return socket;
// };

<<<<<<< HEAD
// export const getAPIUrl = () => API_URL;
=======
export const getAPIUrl = () => API_URL
>>>>>>> 48d90d98bc6ad53b114d228789e3ddf647378e0b

// FILE TRANSFER FUNCTIONALITY


/**
 * Extract file metadata and convert to binary format
 * @param {File} file - The file object from input
 * @param {Array<string>} tags - Optional metadata tags for filtering
 * @returns {Promise<Object>} - File packet data
 */
export const extractFileMetadata = async (file, tags = []) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const arrayBuffer = event.target.result;
      const rawFile = new Uint8Array(arrayBuffer);
      
      // Extract file extension
      const fileName = file.name;
      const lastDotIndex = fileName.lastIndexOf('.');
      const ext = lastDotIndex !== -1 ? fileName.substring(lastDotIndex) : '';
      
      // Determine file type
      const fileType = 'documents';
      
      const filePacket = {
        filename: fileName,
        raw_file: Array.from(rawFile), // Convert to array for JSON serialization
        filetype: fileType,
        ext: ext,
        size_bytes: file.size,
        tags: tags
      };
      
      console.log('📦 File packet created:', {
        filename: fileName,
        ext: ext,
        size_bytes: file.size,
        raw_file_length: filePacket.raw_file.length,
        first_bytes: filePacket.raw_file.slice(0, 10),
        tags: tags
      });
      
      resolve(filePacket);
    };
    
    reader.onerror = (error) => {
      console.error('❌ Error reading file:', error);
      reject(error);
    };
    
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Send a file to another user via socket - DIAGNOSTIC VERSION
 * @param {string} recipientUserId - The user ID of the recipient
 * @param {File} file - The file object to send
 * @param {Array<string>} tags - Optional metadata tags
 * @param {Object} additionalData - Any additional data to include in the message
 * @returns {Promise<Object>} - Server response
 */
export const sendFileToUser = async (recipientUserId, file, tags = [], additionalData = {}) => {
  return new Promise(async (resolve, reject) => {
    if (!socket?.connected) return reject(new Error('Socket not connected'));
    if (!file || !recipientUserId) return reject(new Error('Missing file or recipient ID'));

    try {
      const filePacket = await extractFileMetadata(file, tags);

      const messagePacket = {
        recipient_id: recipientUserId,
        file_packet: [
          filePacket.filename,
          filePacket.raw_file,
          filePacket.filetype,
          filePacket.ext,
          filePacket.size_bytes,
          filePacket.tags
        ],
        ...additionalData
      };

      // Emit with a 30s timeout handling
      let responded = false;
      const timeout = setTimeout(() => {
        if (!responded) reject(new Error('Server response timeout'));
      }, 30000);

      socket.emit('send_file', messagePacket, (response) => {
        responded = true;
        clearTimeout(timeout);

        if (response?.success) {
          resolve({ success: true, ...response });
        } else {
          reject(new Error(response?.error || 'File transfer failed'));
        }
      });

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Setup file transfer event handlers with diagnostics
 * @param {Function} onFileReceived - Callback when file is received
 */
export const setupFileTransferHandlers = (onFileReceived) => {
  console.log('📥 Setting up file transfer handlers...');
  
  // if (!socket) {
  //   console.warn('⚠️ Socket not initialized, creating socket first');
  //   createSocket();
  // }
  // Remove existing listeners to prevent duplicates
  socket.removeAllListeners('file_received');
  socket.removeAllListeners('file_upload_progress');
  socket.removeAllListeners('file_upload_complete');
  socket.removeAllListeners('file_upload_error');
  
  const clientSocket = initializeSocket();
  // Handle incoming file notifications
  clientSocket.on('file_received', (data) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📥 FILE RECEIVED EVENT TRIGGERED');
    console.log('Data:', JSON.stringify(data, null, 2));
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (data.file_url) {
      const fileData = {
        file_url: data.file_url,
        sender_id: data.sender_id,
        recipient_id: data.recipient_id,
        filename: data.filename,
        filetype: data.filetype,
        ext: data.ext,
        size_bytes: data.size_bytes,
        tags: data.tags || [],
        timestamp: data.timestamp || new Date().toISOString(),
        message_id: data.message_id
      };
      
      console.log('✅ File data processed:', {
        filename: fileData.filename,
        from: fileData.sender_id,
        file_url: fileData.file_url
      });
      
      if (onFileReceived && typeof onFileReceived === 'function') {
        onFileReceived(fileData);
      }
    } else {
      console.warn('⚠️ Received file notification without file_url');
      console.log('Data structure:', Object.keys(data));
    }
  });
  
  // Handle upload progress
  clientSocket.on('file_upload_progress', (data) => {
    console.log('📊 File upload progress:', data.progress, '%');
  });
  
  // Handle upload completion
  clientSocket.on('file_upload_complete', (data) => {
    console.log('✅ File upload complete:', data);
  });
  
  // Handle upload errors
  clientSocket.on('file_upload_error', (data) => {
    console.error('❌ File upload error:', data.error);
  });
  
  console.log('✅ File transfer handlers setup complete');
  console.log('Listening for events:', [
    'file_received',
    'file_upload_progress', 
    'file_upload_complete',
    'file_upload_error'
  ]);
};

/**
 * Remove file transfer event handlers
 */
export const removeFileTransferHandlers = () => {
  if (socket) {
    socket.removeAllListeners('file_received');
    socket.removeAllListeners('file_upload_progress');
    socket.removeAllListeners('file_upload_complete');
    socket.removeAllListeners('file_upload_error');
    console.log('🧹 File transfer handlers removed');
  }
};

/**
 * Download file from URL (helper function)
 */
export const downloadFileFromUrl = async (fileUrl, filename) => {
  try {
    console.log('⬇️ Starting download:', filename);
    
    const response = await fetch(fileUrl);
    if (!response.ok) throw new Error('Download failed');
    
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || 'download';
    link.target = '_blank';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.URL.revokeObjectURL(blobUrl);
    
    console.log('✅ Download completed:', filename);
  } catch (error) {
    console.error('❌ Download failed:', error);
    window.open(fileUrl, '_blank');
  }
};

// export default getSocket();