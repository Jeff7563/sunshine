import { clearStoredAuth, getStoredToken } from '../../../utils';

const getBackendURL = (): string => {
    const envURL = (import.meta as any).env.VITE_BACKEND_URL;
    if (envURL) return String(envURL).replace(/\/$/, '');
    if (typeof window !== 'undefined')
        return `${window.location.protocol}//${window.location.hostname}:3008`;
    return 'http://localhost:3008';
};

const getHeaders = (): HeadersInit => {
    const token = getStoredToken();
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
};

const apiRequest = async <T = any>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> => {
    const url = `${getBackendURL()}${endpoint}`;
    const response = await fetch(url, {
        ...options,
        headers: { ...getHeaders(), ...options.headers },
    });

    if (response.status === 401) {
        clearStoredAuth();
        window.location.href = '/login';
        throw new Error('Unauthorized');
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'An error occurred' }));
        throw new Error(error.error || 'An error occurred');
    }

    return await response.json();
};

export interface PremiumRecord {
    premium_id: number;
    premium_name: string;
    price: number;
    created_at: string;
    updated_at: string;
}

export interface PremiumFormData {
    premium_name: string;
    price: number;
}

export const premiumsAPI = {
    getAll: async (): Promise<PremiumRecord[]> => {
        return apiRequest<PremiumRecord[]>('/premiums');
    },

    getById: async (id: number): Promise<PremiumRecord> => {
        return apiRequest<PremiumRecord>(`/premiums/${id}`);
    },

    create: async (data: PremiumFormData): Promise<PremiumRecord> => {
        return apiRequest<PremiumRecord>('/premiums', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    update: async (id: number, data: PremiumFormData): Promise<PremiumRecord> => {
        return apiRequest<PremiumRecord>(`/premiums/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    delete: async (id: number): Promise<void> => {
        await apiRequest(`/premiums/${id}`, { method: 'DELETE' });
    },
};
