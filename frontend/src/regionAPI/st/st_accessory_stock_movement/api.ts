import { requestJson } from '../../shared';
import type { AccessoryStockMovement, AccessoryReceiveRequest, AccessoryTransferRequest } from './types';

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

    receive: async (req: AccessoryReceiveRequest): Promise<void> => {
        await requestJson(
            '/api/st/accessory-stock-movements/receive',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to receive stock'
        );
    },

    transfer: async (req: AccessoryTransferRequest): Promise<void> => {
        await requestJson(
            '/api/st/accessory-stock-movements/transfer',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to transfer stock'
        );
    },
};
