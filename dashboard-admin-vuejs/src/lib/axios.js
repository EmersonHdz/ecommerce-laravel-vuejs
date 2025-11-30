/**
 * Created Emerson Sanchez Hernandez on 15/01/2024.
 */
import axios from "axios";
import router from "../router/index";
import { useAuthStore } from "../stores/useAuthStore";
import pinia from "../stores";

const authStore = useAuthStore(pinia);

// Create axios instance
const axiosClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  withCredentials: true,
});

// Request interceptor to add Authorization header with token
axiosClient.interceptors.request.use(config => {
  if (authStore.user.token) {
    config.headers.Authorization = `Bearer ${authStore.user.token}`;
  }
  return config;
});

// Response interceptor to handle token expiration
axiosClient.interceptors.response.use(response => {
  return response;
}, error => {
  if (error.response?.status === 401) {
    authStore.setToken(null);
    authStore.setUser({});
    router.push({ name: 'login' });
  }

  throw error;
});

export default axiosClient;
