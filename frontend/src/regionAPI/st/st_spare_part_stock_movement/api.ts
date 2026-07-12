import { requestJson } from '../../shared';
import type { SparePartStockMovement, ReceiveRequest, TransferRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stSparePartStockMovementAPI = {
    list: async (): Promise<SparePartStockMovement[]> => {
        const res = await requestJson<ApiResponse<SparePartStockMovement[]> | SparePartStockMovement[]>(
            '/api/st/spare-part-stock-movements',
            { method: 'GET' },
            'Failed to fetch spare-part-stock-movements'
        );
        return unwrap(res) ?? [];
    },

    receive: async (req: ReceiveRequest): Promise<void> => {
        await requestJson(
            '/api/st/spare-part-stock-movements/receive',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to receive stock'
        );
    },

    transfer: async (req: TransferRequest): Promise<void> => {
        await requestJson(
            '/api/st/spare-part-stock-movements/transfer',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to transfer stock'
        );
    },
};
