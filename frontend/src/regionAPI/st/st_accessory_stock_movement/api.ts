import { requestJson } from '../../shared';
import type { AccessoryStockMovement, ReceiveRequest, TransferRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stAccessoryStockMovementAPI = {
    list: async (): Promise<AccessoryStockMovement[]> => {
        const res = await requestJson<ApiResponse<AccessoryStockMovement[]> | AccessoryStockMovement[]>(
            '/api/st/accessory-stock-movements',
            { method: 'GET' },
            'Failed to fetch accessory-stock-movements'
        );
        return unwrap(res) ?? [];
    },

    receive: async (req: ReceiveRequest): Promise<void> => {
        await requestJson(
            '/api/st/accessory-stock-movements/receive',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to receive stock'
        );
    },

    transfer: async (req: TransferRequest): Promise<void> => {
        await requestJson(
            '/api/st/accessory-stock-movements/transfer',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to transfer stock'
        );
    },
};
