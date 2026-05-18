/**
 * Axios กลาง — ทุก feature เรียก backend ผ่านไฟล์นี้
 *
 * - `VITE_BACKEND_URL` ใน `frontend/.env` (เช่น http://localhost:8088)
 * - แนบ JWT อัตโนมัติจาก localStorage key `token`
 * - Auth ใช้ path `/api/auth/*` → ดู `features/auth/services/authApi.ts`
 * - OG ตั้งค่าบริษัท: `/api/og-setup-company` → `features/parameters/setup-company/.../companySetupApi.ts`
 */
import axios from 'axios';
import { getStoredToken } from '../utils';
import { logger } from '../utils/logger';

// ฟังก์ชันดึง URL ของ Backend จาก Environment Variables
const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;
  if (!envURL) {
    throw new Error('Missing VITE_BACKEND_URL in frontend .env');
  }
  return String(envURL).replace(/\/$/, '');
};

// สร้าง Instance ของ Axios
const api = axios.create({
  baseURL: getBackendURL(),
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
    // ปิด Redirect ชั่วคราวเพื่อให้เทสหน้าจอได้แม้ไม่มี Token หรือ API ตอบ 401
    if (error.response && error.response.status === 401) {
      console.warn('401 Unauthorized detected, but redirect is disabled for testing.');
      // clearStoredAuth();
      // if (!window.location.pathname.includes('/login')) {
      //   window.location.href = '/login';
      // }
    }
    
    // ดึง Error Message จาก Backend ถ้ามี และคงสถานะ HTTP ไว้ให้ปลายทางตัดสินใจได้
    const message = error.response?.data?.error || error.message || 'Something went wrong';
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
