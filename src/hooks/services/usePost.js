import { useState } from 'react'
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate'
import { toast } from "react-toastify";

const usePost = () => {
    const request = useAxiosPrivate();
    const [data, setData] = useState({});
    const [error, setError] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const postData = async(url,body) => {
        setLoading(true)
        try {
            const response = await request.post(url, body);
            if(response.status === 200 || response.status === 201){
                if(response.data){
                    setData(response.data);
                    setSuccess(response.data.well_received)
                    toast.success('successful');
                }
            }
        } catch (error) {
            const {error_message} = error.response.data;
            setError(error_message);
            toast.error(error_message);
            setLoading(false)
        } finally{
            setLoading(false)
        }
    }
  return {postData, data, error,loading, success}
}

export default usePost