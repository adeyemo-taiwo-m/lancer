import { createSlice } from "@reduxjs/toolkit";
import { socket } from "../../Components/socket";

const initialState = {
  message_content: '',
  own_id: '',
  recipient_id: '', // string for AI agents, number or string for human users
  type: 'human', // 'ai' | 'human'
  file_packet: null,
};

const messengerSlice = createSlice({
  name: 'messenger',
  initialState,
  reducers: {
    onMessageSend: (_, action) => {
      const {
        message_content,
        own_id,
        recipient_id,
        type,
        file_packet,
        client_message_id,
        timestamp,
      } = action.payload || {};
      const normalizedRecipientId =
        typeof recipient_id === 'string' ? recipient_id : +recipient_id;
      if (!message_content || !own_id || !normalizedRecipientId || !socket) {
        return;
      }

      const message = {
        message_content,
        own_id,
        recipient_id: normalizedRecipientId,
        ...(file_packet?.length ? { file_packet } : {}),
        ...(client_message_id ? { client_message_id } : {}),
        ...(timestamp ? { timestamp } : {}),
      };

      if (type === 'ai') {
        socket.emit('send_agent_message', message);
      } else {
        socket.emit('send_message', message);
      }
    },
  },
});

export const { onMessageSend } = messengerSlice.actions;

export default messengerSlice.reducer;
