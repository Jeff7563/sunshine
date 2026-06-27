import { requestJson } from '../../shared';
import type { StSparePartStockBalance } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stSparePartStockBalanceAPI = {
    list: async (): Promise<StSparePartStockBalance[]> => {
        const res = await requestJson<ApiResponse<StSparePartStockBalance[]> | StSparePartStockBalance[]>(
            '/api/st/spare-part-stock-balances',
            { method: 'GET' },
            'Failed to fetch spare part stock balances'
        );
        return unwrap(res) ?? [];
    },
};
