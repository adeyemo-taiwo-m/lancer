import { useCallback, useEffect, useState } from "react"
import { initializeSocket } from "../Components/socket"

const useChatJoined = (userId) => {
    const[userJoined,setUserJoined] = useState(false);
    let timer;


    const joinUserRoom =  useCallback(() => {
        const onSocketConnetion = initializeSocket();

        timer = setTimeout(() => {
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
                clearTimeout(timer);
                return;
            }
    }, 1000);
}, [userId])

useEffect(()=>{
    joinUserRoom();
    return ()=> clearTimeout(timer);
}, [])
  return {userJoined};
}

export default useChatJoined