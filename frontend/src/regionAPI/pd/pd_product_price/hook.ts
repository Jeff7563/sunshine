// RegionAPI: Hook layer
// File: pd\pd_product_price\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
// Note: createPrice/updatePrice รับ PdProductPriceUpsertPayload (color_id: number[]) — ดู api.ts สำหรับการ map ไป backend

import { useEffect, useState } from 'react';
import { pdProductPriceAPI } from './api';
import type { PdProductPriceRecord, PdProductPriceUpsertPayload } from './types';

export const usePdProductPrice = () => {
  const [data, setData] = useState<PdProductPriceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductPriceAPI.listPrices();
      setData(result);
    } catch (err) {
      console.error('Error fetching prices:', err);
      const message = err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลราคาสินค้าได้';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const createPrice = async (payload: PdProductPriceUpsertPayload) => {
    setError(null);
    await pdProductPriceAPI.createPrice(payload);
    await fetchPrices();
  };

  const updatePrice = async (id: number, payload: PdProductPriceUpsertPayload) => {
    setError(null);
    await pdProductPriceAPI.updatePrice(id, payload);
    await fetchPrices();
  };

  const deletePrice = async (id: number) => {
    setError(null);
    await pdProductPriceAPI.deletePrice(id);
    await fetchPrices();
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchPrices,
    createPrice,
    updatePrice,
    deletePrice,
  };
};
