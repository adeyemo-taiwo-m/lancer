
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate'

//Global get request is handled here.
const useAxiosGetRequest = () => {
    const request = useAxiosPrivate();
    let responseData;
    let errorMessage = {};
    let isLoading = false;
    const getRequest = async(link) => {
        try {
        isLoading = true;
        const response  = await request.get(link);
         if(response.status === 200){
            isLoading = false
            responseData = response?.data;
            return responseData;
        }
        } catch (error) {
            console.log(error);
            isLoading = false;
            if(error){
                errorMessage = error;
            } 
        }
    }
    
  return {getRequest, errorMessage, isLoading}
}

export default useAxiosGetRequest