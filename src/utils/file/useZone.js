import { useState } from "react"


const useZone = () => {
    const [file, setFile] = useState([])
    const handleSetFile = (f) => {
        setFile([f]); 
    }

  return {file, handleSetFile}
}

export default useZone