import { requestJson } from '../../shared';
import type { StAccessoryStockBalance } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stAccessoryStockBalanceAPI = {
    list: async (): Promise<StAccessoryStockBalance[]> => {
        const res = await requestJson<ApiResponse<StAccessoryStockBalance[]> | StAccessoryStockBalance[]>(
            '/api/st/accessory-stock-balances',
            { method: 'GET' },
            'Failed to fetch accessory stock balances'
        );
        return unwrap(res) ?? [];
    },
};
