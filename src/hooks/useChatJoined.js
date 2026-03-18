import { useEffect, useState } from "react"
import { initializeSocket } from "../Components/socket"

const useChatJoined = (userId) => {
    const[userJoined,setUserJoined] = useState(false);
   



useEffect(()=>{
    //AlawAy use the socket instance like this to create a single instace of the socket and to aviod socket leakage.
    const onSocketConnetion = initializeSocket();
    const joinUserRoom = ()=>{
        if(onSocketConnetion.connected && userId){
            setUserJoined(true);
            const roomData = {
                room_name: String(userId),
                user: parseInt(userId)
            };
            onSocketConnetion.emit('join', roomData);
        }
        if(!userId){
            setUserJoined(false);
            return;
        }
    }
    
    joinUserRoom();
    onSocketConnetion.on('connect', joinUserRoom);
    onSocketConnetion.on('reconnect', joinUserRoom);
    
    return ()=>{
        onSocketConnetion.off('connect', joinUserRoom);
        onSocketConnetion.off('reconnect', joinUserRoom)
    }
}, [userId])
  return {userJoined};
}

export default useChatJoined