import axios from 'axios';

export const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = error.response?.data?.message;

    if (!message) {
      if (error.code === 'ECONNABORTED') {
        message = 'Request timed out. Please try again.';
      } else if (!error.response) {
        message = 'Unable to connect to the server. Please verify the backend is running.';
      } else {
        message = error.message || 'An unexpected error occurred.';
      }
    }

    const normalizedError = {
      message,
      status: error.response?.status || null,
      errors: error.response?.data?.errors || null,
      data: error.response?.data || null,
    };

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
