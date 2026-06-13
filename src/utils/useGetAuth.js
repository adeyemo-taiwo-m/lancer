

const useGetAuth = () => {
    const getAuth = ()=>{
      const authToken = localStorage.getItem('AUTHDATA');
      if(authToken){
        return JSON.parse(authToken)
      }
      return {};
    }
  return getAuth;
}

export default useGetAuth