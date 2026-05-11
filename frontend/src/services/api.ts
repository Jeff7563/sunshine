import axios from 'axios';
import { getStoredToken, clearStoredAuth } from '../utils';

// ใช้ /api เพื่อให้ Vite proxy จัดการเรื่อง CORS ตามที่ตั้งไว้ใน vite.config.js
const BASE_URL = '/api';

// สร้าง Instance ของ Axios
const api = axios.create({
  baseURL: BASE_URL,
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
    
    // ดึง Error Message จาก Backend ถ้ามี
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
