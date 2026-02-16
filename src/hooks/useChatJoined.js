import { useCallback, useEffect, useState } from "react"
import { initializeSocket } from "../Components/socket"

const useChatJoined = (userId) => {
    const[userJoined,setUserJoined] = useState(false);
   



useEffect(()=>{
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
    onSocketConnetion.on('connect', joinUserRoom)

    return ()=>{
        onSocketConnetion.off('connect', joinUserRoom);
    }
}, [userId])
  return {userJoined};
}

export default useChatJoined