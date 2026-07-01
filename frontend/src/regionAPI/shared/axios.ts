// RegionAPI: Shared module
// File: shared\axios.ts
// Purpose: Common helper utilities for API communication and typed responses.

import axios from 'axios';
import { logger } from '../../utils/logger';
import { clearAuthSession } from './authSession';
import { API_URL, getHeaders } from './config';
import { redirectToStatusPage, redirectToOffline } from './statusRedirect';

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
    return response;
  },
  (error) => {
    // เชื่อมต่อ Backend ไม่สำเร็จ (ไม่มี response กลับมาเลย) → หน้า 503
    if (!error.response) {
      redirectToOffline(error.config?.url);
    }

    // ล้าง state เฉพาะเมื่อ 401 มาจาก auth endpoint
    // 401 ที่ไม่ใช่ auth ให้ component เรียกใช้งานจัดการเอง โดยไม่ต้องบังคับ logout
    if (error.response?.status === 401 && isAuthEndpoint(error.config?.url)) {
      clearAuthSession();
    }

    // error ที่ผู้ใช้ควรเห็นเป็นหน้าเต็ม (403/404/408/429/5xx) → เด้ง /status/:code
    redirectToStatusPage(error.response?.status, error.config?.url);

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
