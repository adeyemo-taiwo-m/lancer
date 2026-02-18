import React from 'react'

const useGetAuth = () => {
    const getAuth = ()=>{
        return JSON.parse(localStorage.getItem('AUTHDATA') ?? null);
    }
  return getAuth;
}

export default useGetAuth