import { requestJson } from '../../shared';
import type { PdMasterAccessory, CreateAccessoryRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const pdMasterAccessoryAPI = {
    list: async (): Promise<PdMasterAccessory[]> => {
        const res = await requestJson<ApiResponse<PdMasterAccessory[]> | PdMasterAccessory[]>(
            '/api/pd/master-accessories',
            { method: 'GET' },
            'Failed to fetch accessories'
        );
        return unwrap(res) ?? [];
    },
    create: async (data: CreateAccessoryRequest): Promise<PdMasterAccessory | null> => {
        const res = await requestJson<ApiResponse<PdMasterAccessory> | PdMasterAccessory>(
            '/api/pd/master-accessories',
            { method: 'POST', body: JSON.stringify(data) },
            'Failed to create accessory'
        );
        return unwrap(res) ?? null;
    },
    update: async (id: number, data: Partial<CreateAccessoryRequest>): Promise<PdMasterAccessory | null> => {
        const res = await requestJson<ApiResponse<PdMasterAccessory> | PdMasterAccessory>(
            `/api/pd/master-accessories/${id}`,
            { method: 'PUT', body: JSON.stringify(data) },
            'Failed to update accessory'
        );
        return unwrap(res) ?? null;
    },
    delete: async (id: number): Promise<void> => {
        await requestJson(
            `/api/pd/master-accessories/${id}`,
            { method: 'DELETE' },
            'Failed to delete accessory'
        );
    },
};
