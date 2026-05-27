import axios from 'axios';

const AUTH_TOKEN_KEY = 'uiukh_auth_token';

const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const sessionToken = window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  if (sessionToken && sessionToken.trim().length > 0) {
    return sessionToken;
  }

  const legacyToken = window.localStorage.getItem(AUTH_TOKEN_KEY);
  if (legacyToken && legacyToken.trim().length > 0) {
    return legacyToken;
  }

  return null;
};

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
    if (error.response && error.response.status === 401 && typeof window !== 'undefined') {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.dispatchEvent(new Event('auth:clear'));
    }
    
    // ดึง Error Message จาก Backend ถ้ามี (รองรับทั้ง { error } และ { message })
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.response?.data?.data?.message ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
