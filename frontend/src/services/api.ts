import axios from 'axios';
import { getStoredToken, clearStoredAuth } from '../utils';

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
    // ถ้าพบ 401 ให้ส่งกลับไปหน้า Login
    if (error.response && error.response.status === 401) {
      // In standalone/mock mode, we ignore 401 to prevent redirect loop
      const token = getStoredToken();
      if (token === 'mock-token-standalone') {
        return Promise.resolve({ data: [] });
      }

      clearStoredAuth();
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    // ดึง Error Message จาก Backend ถ้ามี
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
