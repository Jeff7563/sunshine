// Backend URL used by Next.js route handlers / server-side proxy
export const BACKEND_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://10.10.10.68';

// Use Next.js API routes as proxy to avoid CORS issues
export const API_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  MENUS_ME: '/api/menus/me',
  MENUS_SEED: '/api/menus/seed',
  PERMISSIONS_MENUS: '/api/permissions/menus',
  PERMISSIONS_USERS: '/api/permissions/users',
  PERMISSIONS_USER: (username: string) => `/api/permissions/users/${encodeURIComponent(username)}`,
  PERMISSIONS_SAVE: '/api/permissions/users/permissions',
  UPDATE_PROFILE: (id: number) => `/api/accounts/${id}`,
};
