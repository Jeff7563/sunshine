import { useState, useCallback } from 'react';
import { stVehicleStockMovementAPI } from './api';
import type { StVehicleStockMovement, ReceiveVehiclesRequest, TransferVehicleRequest } from './types';

export const useStVehicleStockMovement = () => {
    const [data, setData] = useState<StVehicleStockMovement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stVehicleStockMovementAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการเคลื่อนไหวสต็อกรถ');
        } finally {
            setLoading(false);
        }
    }, []);

    const receiveVehicles = useCallback(async (req: ReceiveVehiclesRequest): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            await stVehicleStockMovementAPI.receiveVehicles(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการรับรถเข้าคลัง');
            return false;
        } finally {
            setLoading(false);
        }
    }, [loadData]);

    const transferVehicle = useCallback(async (req: TransferVehicleRequest): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            await stVehicleStockMovementAPI.transferVehicle(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการโอนย้ายรถ');
            return false;
        } finally {
            setLoading(false);
        }
    }, [loadData]);

    return { data, loading, error, loadData, receiveVehicles, transferVehicle };
};
