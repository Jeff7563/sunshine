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

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('/api/auth') || url.includes('/api/auth/');
};

// Interceptor ของ Axios: ล้าง session เฉพาะเมื่อ 401 เกิดจาก auth endpoint
// ป้องกันไม่ให้ API อื่น ๆ ที่ไม่เกี่ยวข้องทำให้ผู้ใช้ถูก logout และไปหน้า login
http.interceptors.response.use(
  (response) => {
    console.log(`[API Connection Success] Axios connected to: ${response.config.url}`);
    return response;
  },
  (error) => {
    // แจ้งเตือนเมื่อเชื่อมต่อ Backend ไม่สำเร็จ (ไม่มี response กลับมาเลย)
    if (!error.response) {
      console.error(`[API Connection Error] Axios failed to connect to: ${error.config?.url}. Backend might be down or unreachable.`, error);
    }

    // ล้าง state เฉพาะเมื่อ 401 มาจาก auth endpoint
    // 401 ที่ไม่ใช่ auth ให้ component เรียกใช้งานจัดการเอง โดยไม่ต้องบังคับ logout
    if (error.response?.status === 401 && isAuthEndpoint(error.config?.url)) {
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
