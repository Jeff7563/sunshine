import { useState, useCallback } from 'react';
import { pdMasterSparePartAPI } from './api';
import type { PdMasterSparePart, CreateSparePartRequest } from './types';

export const usePdMasterSparePart = () => {
    const [data, setData] = useState<PdMasterSparePart[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await pdMasterSparePartAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลอะไหล่');
        } finally {
            setLoading(false);
        }
    }, []);

    const createItem = useCallback(async (req: CreateSparePartRequest): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มอะไหล่');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateSparePartRequest>): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขอะไหล่');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบอะไหล่');
            return false;
        }
    }, [loadData]);

    return { data, loading, error, loadData, createItem, updateItem, deleteItem };
};
