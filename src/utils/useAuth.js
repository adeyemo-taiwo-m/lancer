

const useAuth = () => {
    //void function is not meant to have a return cos its void.
    const setAuth = (value) => {
        localStorage.setItem('AUTHDATA', JSON.stringify(value));
    }
  return setAuth;
}

export default useAuth