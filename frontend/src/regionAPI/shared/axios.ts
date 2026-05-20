import axios from 'axios';
import { getStoredToken } from '../../utils';
import { logger } from '../../utils/logger';
import { API_URL } from './config';

const http = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('401 Unauthorized detected, but redirect is disabled for testing.');
    }

    const message = error.response?.data?.error || error.message || 'Something went wrong';
    const normalizedError = new Error(message) as Error & {
      status?: number;
      response?: unknown;
    };
    normalizedError.status = error.response?.status;
    normalizedError.response = error.response;

    logger.log(normalizedError);

    return Promise.reject(normalizedError);
  }
);

export default http;
