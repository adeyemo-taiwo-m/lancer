

const useAuth = () => {
    const setAuth = (value) => {
        localStorage.setItem('AUTHDATA', JSON.stringify(value));
    }
  return setAuth;
}

export default useAuth