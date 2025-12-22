import { createSlice } from '@reduxjs/toolkit';

const socketSlice = createSlice({
  name: 'socket',
  initialState: {
    isConnected: false,
    isConnecting: false,
    hasJoinedRoom: false,
    socketId: null,
    connectionError: null,
  },
  reducers: {
    connectionStarted: (state) => {
      state.isConnecting = true;
      state.connectionError = null;
    },
    connectionEstablished: (state, action) => {
      state.isConnected = true;
      state.isConnecting = false;
      state.socketId = action.payload;
      state.connectionError = null;
    },
    roomJoined: (state) => {
      state.hasJoinedRoom = true;
    },
    connectionLost: (state, action) => {
      state.isConnected = false;
      state.hasJoinedRoom = false; // Usually lost on disconnect
      state.isConnecting = false;
      state.connectionError = action.payload || 'Disconnected';
    },
  },
});

export const { 
  connectionStarted, 
  connectionEstablished, 
  roomJoined, 
  connectionLost 
} = socketSlice.actions;

export default socketSlice.reducer;