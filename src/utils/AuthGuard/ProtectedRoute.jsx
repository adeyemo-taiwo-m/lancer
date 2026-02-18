
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useGetAuth from '../useGetAuth';

const ProtectedRoute = () => {
    const location = useLocation();
    const getAuth = useGetAuth();
  return getAuth()?.access_jwt ? (
    <Outlet/>
  ) : (
    <Navigate to={'/login'} state={{from: location.pathname}} replace />
  )
}

export default ProtectedRoute