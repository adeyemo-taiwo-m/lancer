import { createSlice } from "@reduxjs/toolkit";
import { socket } from "../../Components/socket";
const initialState = {
    message_content: '',
    own_id: '',
    recipient_id: ''    //must be of string if it is ai else number human string | number
}

const messengerSlice = createSlice({
    name: 'messenger',
    initialState,
    reducers: {
        onMessageSend: (state, action)=>{
            const {message_content, own_id, recipient_id} = action.payload;
            state = action.payload;
            state.recipient_id = typeof recipient_id === 'string' ? recipient_id : +recipient_id;
            if(message_content === '' || !own_id || !recipient_id ){
                return;
            }else{
                state = action.payload;
                console.log(state)
                socket.emit('send_message', state);
            }
        }
    }
})

export const {onMessageSend} = messengerSlice.actions;

export default messengerSlice.reducer;