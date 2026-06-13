import { useState, useCallback } from 'react';
import { pdMasterVehicleAPI } from './api';
import type { PdMasterVehicle, CreateVehicleRequest } from './types';

export const usePdMasterVehicle = () => {
    const [data, setData] = useState<PdMasterVehicle[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await pdMasterVehicleAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลรถ');
        } finally {
            setLoading(false);
        }
    }, []);

    const createItem = useCallback(async (req: CreateVehicleRequest): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มรถ');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateVehicleRequest>): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขรถ');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบรถ');
            return false;
        }
    }, [loadData]);

    return { data, loading, error, loadData, createItem, updateItem, deleteItem };
};
