import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../store/slices/userSlice';
// Make sure these paths match where you created the new files
import socketReducer from '../store/slices/socketSlice'; 
import messengerReducer from '../store/slices/messengerSlice';
import dateformatterReducer from '../store/slices/dateformatterSlice';
// import { socketMiddleware } from '../store/middleware/socketMiddleware';

const store = configureStore({
    reducer: {
        user: userReducer,
        socket: socketReducer, // Adds the connection state to Redux
        messenger: messengerReducer,
        formatter: dateformatterReducer,
    },
    // This connects the middleware 
    // middleware: (getDefaultMiddleware) =>
    //     getDefaultMiddleware().concat(socketMiddleware),
});

export default store;