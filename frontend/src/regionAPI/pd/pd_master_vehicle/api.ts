import { requestJson } from '../../shared';
import type { PdMasterVehicle, CreateVehicleRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const pdMasterVehicleAPI = {
    list: async (): Promise<PdMasterVehicle[]> => {
        const res = await requestJson<ApiResponse<PdMasterVehicle[]> | PdMasterVehicle[]>(
            '/api/pd/master-vehicles',
            { method: 'GET' },
            'Failed to fetch vehicles'
        );
        return unwrap(res) ?? [];
    },
    create: async (data: CreateVehicleRequest): Promise<PdMasterVehicle | null> => {
        const res = await requestJson<ApiResponse<PdMasterVehicle> | PdMasterVehicle>(
            '/api/pd/master-vehicles',
            { method: 'POST', body: JSON.stringify(data) },
            'Failed to create vehicle'
        );
        return unwrap(res) ?? null;
    },
    update: async (id: number, data: Partial<CreateVehicleRequest>): Promise<PdMasterVehicle | null> => {
        const res = await requestJson<ApiResponse<PdMasterVehicle> | PdMasterVehicle>(
            `/api/pd/master-vehicles/${id}`,
            { method: 'PUT', body: JSON.stringify(data) },
            'Failed to update vehicle'
        );
        return unwrap(res) ?? null;
    },
    delete: async (id: number): Promise<void> => {
        await requestJson(
            `/api/pd/master-vehicles/${id}`,
            { method: 'DELETE' },
            'Failed to delete vehicle'
        );
    },
};
