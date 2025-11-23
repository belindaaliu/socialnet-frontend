import axios from "axios";

const api = axios.create({
    baseURL: `${process.env.REACT_APP_API_URL}/api` || "http://localhost:5000/api", 
   // baseURL: "http://localhost:5000/api",
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
