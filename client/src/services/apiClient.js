import axios from 'axios';
import { getAccessToken, setAccessToken, clearAccessToken } from './tokenService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

apiClient.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue  = [];

function processQueue(error, token = null) {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config;
    const status   = error.response?.status;
    const serverMessage = error.response?.data?.message;

    if (status === 401 && !original._retry && !original.url?.includes('/auth/login') && !original.url?.includes('/auth/refresh')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          original.headers['Authorization'] = `Bearer ${token}`;
          return apiClient(original);
        }).catch(err => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = res.data.accessToken;
        setAccessToken(newToken);
        original.headers['Authorization'] = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return apiClient(original);
      } catch (refreshError) {
        processQueue(refreshError, null);
        const refreshStatus = refreshError?.response?.status;
        // ISS-058 & ISS-022: Only purge session and redirect to /login on explicit 401/403 invalid token
        if (refreshStatus === 401 || refreshStatus === 403) {
          clearAccessToken();
          window.location.href = '/login';
          return Promise.reject(new Error('Session expired. Please login again.'));
        }
        // Keep session and reject with error for transient network/server failures
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 401 && original.url?.includes('/auth/login')) {
      return Promise.reject(error);
    }

    if (status === 401) {
      clearAccessToken();
      window.location.href = '/login';
      return Promise.reject(new Error('Session expired. Please login again.'));
    }

    // ISS-022: Preserve server message where safe and provide specific messages
    if (status === 403) return Promise.reject(new Error(serverMessage || 'Access denied.'));
    if (status === 404) return Promise.reject(new Error(serverMessage || 'Not found.'));
    if (status >= 500) return Promise.reject(new Error(serverMessage || 'Server error. Try again later.'));
    if (!error.response) return Promise.reject(new Error('Network error. Please check your connection.'));
    return Promise.reject(new Error(serverMessage || 'Something went wrong.'));
  }
);

export default apiClient;
