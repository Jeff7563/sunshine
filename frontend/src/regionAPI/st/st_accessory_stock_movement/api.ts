import { requestJson } from '../../shared';
import type { StAccessoryStockMovement } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stAccessoryStockMovementAPI = {
    list: async (): Promise<StAccessoryStockMovement[]> => {
        const res = await requestJson<ApiResponse<StAccessoryStockMovement[]> | StAccessoryStockMovement[]>(
            '/api/st/accessory-stock-movements',
            { method: 'GET' },
            'Failed to fetch accessory stock movements'
        );
        return unwrap(res) ?? [];
    },
};
