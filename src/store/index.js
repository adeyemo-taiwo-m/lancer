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
    // This middle wear is created because i am sending a non-serializable content
    //with the redux, so in order to support it, there is need to do this configuration for the middlewear
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                //for info on how this is implement use the url : https://redux-toolkit.js.org/usage/usage-guide#working-with-non-serializable-data
                //ignore action type
                ignoreActions: ['messenger/onMessageSend'],
                // Ignore these field paths in actions
                ignoredActionPaths: ['payload.file_packet'],
                // Ignore these paths in the state
                ignoredPaths: ['messenger.file_packet']
            }
        }),
});

export default store;