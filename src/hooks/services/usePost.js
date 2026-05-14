import { useState } from 'react'
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate'
import { toast } from "react-toastify";

const usePost = () => {
    const request = useAxiosPrivate();
    const [data, setData] = useState({});
    const [error, setError] = useState({});
    const [loading, setLoading] = useState(false);

    const postData = async(url,body) => {
        setLoading(true)
        try {
            const response = await request.post(url, body);
            if(response.status === 200){
                // console.log(response.data.well_received)
                setData(response.data);
                toast.success('Task successfully created');
            }
        } catch (error) {
            setError(error.message);
            toast.error(error.message);
            setLoading(false)
        } finally{
            setLoading(false)
        }
    }
  return {postData, data, error,loading}
}

export default usePost