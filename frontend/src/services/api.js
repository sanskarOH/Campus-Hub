import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL;
console.log(API_BASE);
const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("campus_hub_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally - clear auth and redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("campus_hub_token");
      localStorage.removeItem("campus_hub_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
