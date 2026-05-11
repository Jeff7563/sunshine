import axios from 'axios';
import { getStoredToken } from '../utils';

const BASE_URL = (import.meta as any).env.VITE_BACKEND_URL || 'http://10.10.10.70:8099';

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
    // TODO: เปิด redirect กลับมาเมื่อ backend พร้อม
    // ถ้าพบ 401 ให้ส่งกลับไปหน้า Login
    // if (error.response && error.response.status === 401) {
    //   clearStoredAuth();
    //   // ไม่ redirect ทันทีถ้าอยู่ในหน้า Login อยู่แล้ว เพื่อป้องกัน loop
    //   if (!window.location.pathname.includes('/login')) {
    //     window.location.href = '/login';
    //   }
    // }
    
    // ดึง Error Message จาก Backend ถ้ามี
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
