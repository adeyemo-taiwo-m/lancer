import axios from "axios";

const rawApiUrl = (
  import.meta.env.VITE_API_URL || "https://lancer-web-service.onrender.com"
).replace(/\/+$/, "");

const BASE_URL = rawApiUrl.endsWith("/api")
  ? `${rawApiUrl}/`
  : `${rawApiUrl}/api/`;

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
});

export const axiosPrivateInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});
