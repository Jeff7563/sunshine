import axios from 'axios';
import { getStoredToken } from '@/regionAPI/shared/authSession';
import { redirectToStatusPage, redirectToOffline } from '@/regionAPI/shared/statusRedirect';
import { logger } from '../utils/logger';

// ฟังก์ชันดึง URL ของ Backend จาก Environment Variables
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;

  if (envURL) {
    return String(envURL).replace(/\/$/, '');
  }

  // Fallback สำหรับ Local Development
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }

  return 'http://localhost:3008';
};

// สร้าง Instance ของ Axios
const api = axios.create({
  baseURL: getBackendURL(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: แนบ JWT Token เข้าไปใน Header อัตโนมัติถ้ามี
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: จัดการ Error ทั่วไป (เช่น 401 Unauthorized)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // เชื่อมต่อ backend ไม่ได้ (ไม่มี response) → หน้า 503
    if (!error.response) {
      redirectToOffline(error.config?.url);
    }

    // ปิด redirect ชั่วคราวเพื่อให้เทสหน้าจอได้แม้ไม่มี Token หรือ API ตอบ 401
    if (error.response && error.response.status === 401) {
      console.warn('401 Unauthorized detected, but redirect is disabled for testing.');
      // TODO: เปิด redirect กลับมาเมื่อ backend พร้อม
      // clearStoredAuth();
      // if (!window.location.pathname.includes('/login')) {
      //   window.location.href = '/login';
      // }
    }

    // error ที่ผู้ใช้ควรเห็นเป็นหน้าเต็ม (403/404/408/429/5xx) → เด้ง /status/:code
    redirectToStatusPage(error.response?.status, error.config?.url);

    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.response?.data?.data?.message ||
      error.message ||
      'Something went wrong';

    const normalizedError = new Error(message) as Error & {
      status?: number;
      response?: unknown;
    };
    normalizedError.status = error.response?.status;
    normalizedError.response = error.response;

    // บันทึกลง System Log อัตโนมัติ
    logger.log(normalizedError);

    return Promise.reject(normalizedError);
  }
);

export default api;
