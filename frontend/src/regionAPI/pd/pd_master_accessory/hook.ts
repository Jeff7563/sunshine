import { useState, useCallback } from 'react';
import { pdMasterAccessoryAPI } from './api';
import type { PdMasterAccessory, CreateAccessoryRequest } from './types';

export const usePdMasterAccessory = () => {
    const [data, setData] = useState<PdMasterAccessory[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await pdMasterAccessoryAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลของแถม');
        } finally {
            setLoading(false);
        }
    }, []);

    const createItem = useCallback(async (req: CreateAccessoryRequest): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มของแถม');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateAccessoryRequest>): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขของแถม');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบของแถม');
            return false;
        }
    }, [loadData]);

    return { data, loading, error, loadData, createItem, updateItem, deleteItem };
};
