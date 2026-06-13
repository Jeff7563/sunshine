import { useState, useCallback } from 'react';
import { stAccessoryStockBalanceAPI } from './api';
import type { StAccessoryStockBalance } from './types';

export const useStAccessoryStockBalance = () => {
    const [data, setData] = useState<StAccessoryStockBalance[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stAccessoryStockBalanceAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลสต็อกของแถม');
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, loadData };
};
