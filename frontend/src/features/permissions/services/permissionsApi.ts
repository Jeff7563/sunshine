import { clearStoredAuth, getStoredToken } from '../../../utils';
import type {
  PermissionMenu,
  PermissionAccount,
  UserPermission,
  UserPermissionPayload,
} from '../types';

const getBackendURL = (): string => {
  const envURL = (import.meta as any).env.VITE_BACKEND_URL;

  if (envURL) {
    return String(envURL).replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3008`;
  }

  return 'http://localhost:3008';
};

const getHeaders = (): HeadersInit => {
  const token = getStoredToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

const apiRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${getBackendURL()}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    clearStoredAuth();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || 'Request failed');
  }

  return payload as T;
};

export const permissionsApi = {
  getMenus: async (): Promise<PermissionMenu[]> => {
    return apiRequest<PermissionMenu[]>('/permissions/menus');
  },

  getAccounts: async (): Promise<PermissionAccount[]> => {
    const response = await apiRequest<{ accounts: PermissionAccount[] }>('/accounts');
    return response.accounts ?? [];
  },

  getAccPermissions: async (accUser: string): Promise<UserPermission[]> => {
    return apiRequest<UserPermission[]>(`/permissions/users/${accUser}`);
  },

  saveUserPermissions: async (payload: UserPermissionPayload): Promise<void> => {
    await apiRequest('/permissions/users/permissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export default permissionsApi;