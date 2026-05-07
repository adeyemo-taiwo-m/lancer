
import { useEffect, useRef, useState } from 'react'

const useFilePicker = () => {
    const fileInputRef = useRef(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [currentfile, setcurrentFile] = useState([]);

 

    const onFileTriggered=()=>{
        fileInputRef.current?.click();
    }

    const onFileChanged=(event)=>{
        const file = event.target.files[0];
        if(!file){
            return;
        }else{
            setSelectedFile(file);
            setcurrentFile((oldfiles)=>{
                return [...oldfiles, file]
            });  
        }
    }

    const onFileRemove=()=>{
        const index = currentfile.findIndex((item)=> item.name === selectedFile.name);
        //item is found
        if(index !== -1){
            //do not mutate the state directly, always 
            // create a copy, do the action on the copy then set the copy to update the state
            const updatedFile = [...currentfile];
            updatedFile.splice(index, 1)
            setcurrentFile(updatedFile);
            setSelectedFile(null)
        }
    }

    const onFileReset =()=>{
        setSelectedFile(null);
        setcurrentFile([]);
        if(fileInputRef.current){
            fileInputRef.current.value = null;
        }
    }
  return {
    onFileTriggered,
    fileInputRef,
    selectedFile,
    onFileChanged,
    onFileRemove,
    currentfile,
    onFileReset
  }
}

export default useFilePicker