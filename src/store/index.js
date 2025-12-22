import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../store/slices/userSlice';
// Make sure these paths match where you created the new files
import socketReducer from '../store/slices/socketSlice'; 
import { socketMiddleware } from '../store/middleware/socketMiddleware';

const store = configureStore({
    reducer: {
        user: userReducer,
        socket: socketReducer, // Adds the connection state to Redux
    },
    // This connects the middleware 
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(socketMiddleware),
});

export default store;