import { useState, useCallback } from 'react';
import { stAccessoryStockMovementAPI } from './api';
import type { StAccessoryStockMovement } from './types';

export const useStAccessoryStockMovement = () => {
    const [data, setData] = useState<StAccessoryStockMovement[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stAccessoryStockMovementAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการเคลื่อนไหวสต็อกของแถม');
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, loadData };
};
