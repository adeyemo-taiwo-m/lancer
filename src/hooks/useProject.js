import React, { useEffect, useState } from 'react'
import useAxiosGetRequest from './services/useAxiosGetRequest'

const useProject = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const {responseData, isLoading} = useAxiosGetRequest('projects');

    useEffect(()=>{
        setProjects(responseData?.projects);
        setLoading(isLoading);
    }, [responseData?.projects])
  return {projects, loading}
}

export default useProject