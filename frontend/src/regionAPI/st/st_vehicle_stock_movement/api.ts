import { requestJson } from '../../shared';
import type { StVehicleStockMovement, ReceiveVehiclesRequest, TransferVehicleRequest } from './types';

interface ApiResponse<T> {
    success?: boolean;
    status?: string;
    data?: T;
    message?: string | null;
}

const unwrap = <T>(res: ApiResponse<T> | T): T =>
    ((res as ApiResponse<T>)?.data ?? res) as T;

export const stVehicleStockMovementAPI = {
    list: async (): Promise<StVehicleStockMovement[]> => {
        const res = await requestJson<ApiResponse<StVehicleStockMovement[]> | StVehicleStockMovement[]>(
            '/api/st/vehicle-stock-movements',
            { method: 'GET' },
            'Failed to fetch vehicle stock movements'
        );
        return unwrap(res) ?? [];
    },

    receiveVehicles: async (req: ReceiveVehiclesRequest): Promise<void> => {
        await requestJson(
            '/api/st/vehicle-stock-movements/receive',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to receive vehicles'
        );
    },

    transferVehicle: async (req: TransferVehicleRequest): Promise<void> => {
        await requestJson(
            '/api/st/vehicle-stock-movements/transfer',
            { method: 'POST', body: JSON.stringify(req) },
            'Failed to transfer vehicle'
        );
    },
};
