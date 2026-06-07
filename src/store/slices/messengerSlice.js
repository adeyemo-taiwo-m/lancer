import { createSlice } from "@reduxjs/toolkit";
import { socket } from "../../Components/socket";
const initialState = {
    message_content: '',
    own_id: '',
    recipient_id: '', //must be of string if it is ai else number human string | number
    type: 'ai' | 'human',
    file_packet: null
}

const messengerSlice = createSlice({
    name: 'messenger',
    initialState,
    reducers: {
        onMessageSend: (state, action)=>{
            const {message_content, own_id, recipient_id, type} = action.payload;
            state = action.payload;
            state.recipient_id = typeof recipient_id === 'string' ? recipient_id : +recipient_id;
            if(message_content === '' || !own_id || !recipient_id ){
                return;
            }else{
                state = action.payload;
                const {message_content, own_id, recipient_id, type, file_packet} = state;
                let message ;
                if(file_packet?.length !== 0){
                    file_packet.forEach(p=>{
                        if(p !== undefined){
                            message = {
                                message_content,
                                own_id,
                                recipient_id,
                                file_packet: file_packet 
                            }
                        }else{
                            message = {
                                message_content,
                                own_id,
                                recipient_id
                            }
                        }
                    })
                }else{
                   if(file_packet?.length === 0){
                        message = {
                            message_content,
                            own_id,
                            recipient_id
                        }
                   }else{
                        message = {
                            message_content,
                            own_id,
                            recipient_id,
                            file_packet: file_packet 
                        }  
                   }
                }
               
                if(type === 'ai'){
                    socket.emit('send_agent_message', message);
                }else{
                    socket.emit('send_message', message);
                } 
            }
        }
    }
})

export const {onMessageSend} = messengerSlice.actions;

export default messengerSlice.reducer;
