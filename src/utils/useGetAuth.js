

const readAuthData = () => {
  try {
    const authToken = localStorage.getItem('AUTHDATA');
    if (authToken) {
      return JSON.parse(authToken) || {};
    }
  } catch {
    return {};
  }
  return {};
};

const useGetAuth = () => readAuthData;

export { readAuthData };
export default useGetAuth;