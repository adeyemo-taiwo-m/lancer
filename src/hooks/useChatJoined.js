import { useEffect, useState } from "react"
import { initializeSocket, setRoomJoined } from "../Components/socket"

const useChatJoined = (userId) => {
    const[userJoined,setUserJoined] = useState(false);
   



useEffect(()=>{
    //AlawAy use the socket instance like this to create a single instace of the socket and to aviod socket leakage.
    const onSocketConnetion = initializeSocket();
    if (!onSocketConnetion) {
        setUserJoined(false);
        setRoomJoined(false);
        return;
    }

    const joinUserRoom = ()=>{
        if(onSocketConnetion.connected && userId){
            setUserJoined(true);
            setRoomJoined(true);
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

    const handleDisconnect = () => {
        setUserJoined(false);
        setRoomJoined(false);
    };
    
    joinUserRoom();
    onSocketConnetion.on('connect', joinUserRoom);
    onSocketConnetion.on('reconnect', joinUserRoom);
    onSocketConnetion.on('disconnect', handleDisconnect);
    
    return ()=>{
        onSocketConnetion.off('connect', joinUserRoom);
        onSocketConnetion.off('reconnect', joinUserRoom)
        onSocketConnetion.off('disconnect', handleDisconnect);
    }
}, [userId])
  return {userJoined};
}

export default useChatJoined
