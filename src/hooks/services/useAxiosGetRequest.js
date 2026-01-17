
import { useEffect, useState } from 'react';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate'

//Global get request is handled here.
const useAxiosGetRequest = (link) => {
    const request = useAxiosPrivate();
    const [errorMessage, setErrorMessage] = useState({});
    const [responseData, setResoponseData] = useState();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(()=>{
        getRequest();
    }, [link])

    const getRequest = async() => {
        try {
        setIsLoading(true);
        const response  = await request.get(link);
         if(response.status === 200){
            // console.log(response.data)
             setResoponseData(response?.data);
        }
        } catch (error) {
            setErrorMessage(error);
        } finally{
            setIsLoading(false);
        }
    }
    
  return {responseData, errorMessage, isLoading}
}

export default useAxiosGetRequest