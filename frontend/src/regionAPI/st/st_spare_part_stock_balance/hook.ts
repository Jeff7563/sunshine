import { useState, useCallback } from 'react';
import { stSparePartStockBalanceAPI } from './api';
import type { StSparePartStockBalance } from './types';

export const useStSparePartStockBalance = () => {
    const [data, setData] = useState<StSparePartStockBalance[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stSparePartStockBalanceAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลสต็อกอะไหล่');
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, loadData };
};
