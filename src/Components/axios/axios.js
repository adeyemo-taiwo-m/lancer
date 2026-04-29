
import axios from "axios";
const BASE_URL = 'https://lancer-web-service.onrender.com/api/'
// import.meta.env.VITE_API_URL; replace with this when the env is placed visible
export const axiosInstance = axios.create({
    baseURL: 'https://lancer-web-service.onrender.com/api/',
    headers: {'Content-Type': 'application/json'}
})

export const  axiosPrivateInstance = axios.create({
    baseURL: BASE_URL,
    headers: {'Content-Type': 'application/json'},
    withCredentials: true
})
