import { requestJson } from '../../shared';
import type { PdMasterSparePart, CreateSparePartRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const pdMasterSparePartAPI = {
    list: async (): Promise<PdMasterSparePart[]> => {
        const res = await requestJson<ApiResponse<PdMasterSparePart[]> | PdMasterSparePart[]>(
            '/api/pd/master-spare-parts',
            { method: 'GET' },
            'Failed to fetch spare parts'
        );
        return unwrap(res) ?? [];
    },
    create: async (data: CreateSparePartRequest): Promise<PdMasterSparePart | null> => {
        const res = await requestJson<ApiResponse<PdMasterSparePart> | PdMasterSparePart>(
            '/api/pd/master-spare-parts',
            { method: 'POST', body: JSON.stringify(data) },
            'Failed to create spare part'
        );
        return unwrap(res) ?? null;
    },
    update: async (id: number, data: Partial<CreateSparePartRequest>): Promise<PdMasterSparePart | null> => {
        const res = await requestJson<ApiResponse<PdMasterSparePart> | PdMasterSparePart>(
            `/api/pd/master-spare-parts/${id}`,
            { method: 'PUT', body: JSON.stringify(data) },
            'Failed to update spare part'
        );
        return unwrap(res) ?? null;
    },
    delete: async (id: number): Promise<void> => {
        await requestJson(
            `/api/pd/master-spare-parts/${id}`,
            { method: 'DELETE' },
            'Failed to delete spare part'
        );
    },
};
