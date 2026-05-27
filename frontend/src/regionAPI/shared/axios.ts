// RegionAPI: Shared module
// File: shared\axios.ts
// Purpose: Common helper utilities for API communication and typed responses.

import axios from 'axios';
import { logger } from '../../utils/logger';
import { clearAuthSession } from './authSession';
import { API_URL, getHeaders } from './config';

const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use(
  (config) => {
    if (config.headers) {
      Object.assign(config.headers, getHeaders());
    }

    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthSession();
    }

    const responseData = error.response?.data;
    const message =
      responseData?.error
      || responseData?.message
      || error.message
      || 'Something went wrong';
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
