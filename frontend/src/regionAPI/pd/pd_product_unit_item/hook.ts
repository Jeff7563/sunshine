import { ProductUnitItemRecord } from '@/regionAPI/pd/pd_product_unit_item/types';
// RegionAPI: Hook layer
// File: pd\pd_product_unit_item\hook.ts

import { useEffect, useState, useCallback } from 'react';
import { pdProductUnitItemAPI } from './api';
import type { ProductUnitItem, ProductUnitItemUpsertPayload } from './types';

export const usePdProductUnitItem = () => {
    const [data, setData] = useState<ProductUnitItemRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchUnitItems = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await pdProductUnitItemAPI.list();
            setData(result);
        } catch (err: any) {
            console.error('Error fetching unit items:', err);
            setError(err.message || 'ไม่สามารถดึงข้อมูลหน่วยนับได้');
        } finally {
            setLoading(false);
        }
    }, []);

    const createUnitItem = useCallback(async (payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.create(payload);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถเพิ่มหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);

    const updateUnitItem = useCallback(async (id: number, payload: ProductUnitItemUpsertPayload): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.update(id, payload);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถแก้ไขหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);

    const deleteUnitItem = useCallback(async (id: number): Promise<boolean> => {
        setError(null);
        try {
            await pdProductUnitItemAPI.delete(id);
            await fetchUnitItems();
            return true;
        } catch (err: any) {
            setError(err.message || 'ไม่สามารถลบหน่วยนับได้');
            return false;
        }
    }, [fetchUnitItems]);

    useEffect(() => {
        fetchUnitItems();
    }, [fetchUnitItems]);

    return {
        data,
        loading,
        error,
        refetch: fetchUnitItems,
        createUnitItem,
        updateUnitItem,
        deleteUnitItem,
    };
};
