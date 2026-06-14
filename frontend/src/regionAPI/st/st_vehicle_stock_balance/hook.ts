import { useState, useCallback } from 'react';
import { stVehicleStockBalanceAPI } from './api';
import type { StVehicleStockBalance } from './types';

export const useStVehicleStockBalance = () => {
    const [data, setData] = useState<StVehicleStockBalance[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await stVehicleStockBalanceAPI.list();
            setData(result);
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลสต็อกรถ');
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, loadData };
};
