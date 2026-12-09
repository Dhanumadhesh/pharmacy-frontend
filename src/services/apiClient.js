import axios from 'axios';

export const TOKEN_KEY = 'meditrack.token';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  let token = null;
  try { token = sessionStorage.getItem(TOKEN_KEY); } catch { /* storage unavailable */ }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || (error.request ? 'Cannot connect to the pharmacy backend. Check that it is running.' : error.message);
    return Promise.reject(new Error(message));
  },
);

export const responseData = (response) => response.data.data;
