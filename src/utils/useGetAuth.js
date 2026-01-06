import React from 'react'

const useGetAuth = () => {
    const getAuth = ()=>{
        return JSON.parse(localStorage.getItem('AUTHDATA') ?? {});
    }
  return getAuth;
}

export default useGetAuth