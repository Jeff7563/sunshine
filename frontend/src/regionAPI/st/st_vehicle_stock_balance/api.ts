import { requestJson } from '../../shared';
import type { StVehicleStockBalance } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stVehicleStockBalanceAPI = {
    list: async (): Promise<StVehicleStockBalance[]> => {
        const res = await requestJson<ApiResponse<StVehicleStockBalance[]> | StVehicleStockBalance[]>(
            '/api/st/vehicle-stock-balances',
            { method: 'GET' },
            'Failed to fetch vehicle stock balances'
        );
        return unwrap(res) ?? [];
    },
};
