import { useState, useCallback } from 'react';
import { stSparePartStockMovementAPI } from './api';
import type { StSparePartStockMovement } from './types';

export const useStSparePartStockMovement = () => {
    const [data, setData] = useState<StSparePartStockMovement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stSparePartStockMovementAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการเคลื่อนไหวสต็อกอะไหล่');
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, loadData };
};
