import { useState } from 'react';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';
import { toast } from 'react-toastify';

const usePost = () => {
  const request = useAxiosPrivate();
  const [data, setData] = useState({});
  const [error, setError] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const postData = async (url, body) => {
    setLoading(true);
    setSuccess(false);
    setError({});
    try {
      const response = await request.post(url, body);
      if (response.status === 200 || response.status === 201) {
        if (response.data) {
          setData(response.data);
          const ok = response.data.well_received !== false;
          setSuccess(ok);
          if (ok) {
            toast.success(response.data.message || 'Successful');
          } else {
            const msg = response.data.error_message || response.data.error || 'Request failed';
            setError(msg);
            toast.error(msg);
          }
          return response.data;
        }
      }
      return null;
    } catch (err) {
      const msg =
        err?.response?.data?.error_message ||
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Request failed';
      setError(msg);
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { postData, data, error, loading, success };
};

export default usePost;