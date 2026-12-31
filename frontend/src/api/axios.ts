import axios from 'axios';
import { getToken } from '@/utils/auth';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only what went wrong and where: never the token, what was sent or what came back.
    if (__DEV__) {
      console.warn('API error:', error.response?.status ?? error.message, error.config?.url);
    }

    return Promise.reject(error);
  }
);

export default api;
