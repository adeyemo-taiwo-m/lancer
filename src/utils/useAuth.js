

const writeAuthData = (value) => {
  if (!value || typeof value !== 'object') return;
  localStorage.setItem('AUTHDATA', JSON.stringify(value));
  if (value.access_jwt) {
    localStorage.setItem('access_jwt', value.access_jwt);
  }
  if (value.refresh_jwt) {
    localStorage.setItem('refresh_jwt', value.refresh_jwt);
  }
  if (value.user_id !== undefined && value.user_id !== null) {
    localStorage.setItem('user_id', String(value.user_id));
  }
};

const useAuth = () => writeAuthData;

export { writeAuthData };
export default useAuth;