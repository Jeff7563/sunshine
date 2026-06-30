// RegionAPI: Shared module
// File: shared\axios.ts
// Purpose: Common helper utilities for API communication and typed responses.

import axios from 'axios';
import { logger } from '../../utils/logger';
import { clearAuthSession } from './authSession';
import { API_URL, getHeaders } from './config';

const APP_BASE = (import.meta as any).env?.BASE_URL || '/';
const toAppPath = (path: string) => {
  const base = String(APP_BASE || '/');
  const normBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normPath = path.startsWith('/') ? path : `/${path}`;
  return `${normBase}${normPath}` || normPath;
};

const isAlreadyOnStatusPage = () =>
  typeof window !== 'undefined' && window.location.pathname.includes('/status/');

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
    // แจ้งเตือนเมื่อเชื่อมต่อ Backend ไม่สำเร็จ (ไม่มี response กลับมาเลย)
    if (!error.response) {
      // Backend down / network error → show 503 runtime page
      if (!isAlreadyOnStatusPage() && typeof window !== 'undefined') {
        const from = encodeURIComponent(window.location.pathname + window.location.search);
        const url = encodeURIComponent(error.config?.url || '');
        window.location.assign(toAppPath(`/status/503?from=${from}&url=${url}`));
      }
    }

    // ล้าง state เฉพาะเมื่อ 401 มาจาก auth endpoint
    // 401 ที่ไม่ใช่ auth ให้ component เรียกใช้งานจัดการเอง โดยไม่ต้องบังคับ logout
    if (error.response?.status === 401 && isAuthEndpoint(error.config?.url)) {
      clearAuthSession();
    }

    // Runtime status page for real user-facing errors
    const status = error.response?.status;
    const shouldShowStatusPage =
      status === 403 ||
      status === 404 ||
      status === 408 ||
      status === 429 ||
      (typeof status === 'number' && status >= 500);

    if (shouldShowStatusPage && !isAlreadyOnStatusPage() && typeof window !== 'undefined') {
      const from = encodeURIComponent(window.location.pathname + window.location.search);
      const url = encodeURIComponent(error.config?.url || '');
      window.location.assign(toAppPath(`/status/${status}?from=${from}&url=${url}`));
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
