// import { socket, 
//   disconnectSocket,
//   hasJoinedRoom // <--- NEW IMPORT
// } from '../../Components/socket'; 
// import { 
//   connectionStarted, 
//   connectionEstablished, 
//   connectionLost, 
//   roomJoined 
// } from '../slices/socketSlice';

// export const socketMiddleware = (store) => {
//   let listenersAttached = false;

//   return (next) => (action) => {
//     // 1. LISTEN FOR AUTH ACTIONS (Unchanged)
//     if (action.type === 'user/setAuthData' && action.payload?.user_id) {
//       console.log('🔌 Middleware: Auth detected, initializing socket...');
//       store.dispatch(connectionStarted());
//     }

//     if (action.type === 'user/clearAuthData') {
//       disconnectSocket();
//       store.dispatch(connectionLost('User logged out'));
//     }

//     // 2. ATTACH LISTENERS
    
//     if (socket && !listenersAttached) {
//       listenersAttached = true;

//       socket.on('connect', () => {
//         store.dispatch(connectionEstablished(socket.id));
//       });

//       socket.on('disconnect', (reason) => {
//         store.dispatch(connectionLost(reason));
//       });

//       socket.on('joined', () => {
//         store.dispatch(roomJoined());
//       });

//       socket.on('connect_error', (err) => {
//         store.dispatch(connectionLost(err.message));
//       });
      
//       // === CRITICAL FIX STARTS HERE ===
//       // Check immediate state in case we missed the events
//       if (socket.connected) {
//         store.dispatch(connectionEstablished(socket.id));
        
//         // Check if we are ALREADY inside the room
//         if (hasJoinedRoom()) {
//              console.log('🔌 Middleware: Found existing room join, syncing Redux.');
//              store.dispatch(roomJoined());
//         }
//       }
//       // === CRITICAL FIX ENDS HERE ===
//     }

//     return next(action);
//   };
// };