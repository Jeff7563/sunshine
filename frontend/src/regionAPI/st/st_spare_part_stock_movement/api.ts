import { requestJson } from '../../shared';
import type { StSparePartStockMovement } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stSparePartStockMovementAPI = {
    list: async (): Promise<StSparePartStockMovement[]> => {
        const res = await requestJson<ApiResponse<StSparePartStockMovement[]> | StSparePartStockMovement[]>(
            '/api/st/spare-part-stock-movements',
            { method: 'GET' },
            'Failed to fetch spare part stock movements'
        );
        return unwrap(res) ?? [];
    },
};
