import React, { useEffect, useState } from 'react'
import useAxiosGetRequest from './services/useAxiosGetRequest'

const useJobs = () => {
    const {responseData, isLoading} = useAxiosGetRequest('jobs');
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(isLoading);
    useEffect(()=>{
        if(!responseData?.jobs){
            setLoading(true);
        }else{
            setJobs(responseData?.jobs);
            setLoading(false);
        }
    }, [responseData?.jobs])
  return {jobs, loading}
}

export default useJobs