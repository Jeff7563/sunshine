// RegionAPI: Hook layer
// File: pr\pr_promotion\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { prPromotionAPI } from './api';
import type {
  PrPromotionRecord,
  PrPromotionUpsertPayload,
} from './types';

export const usePrPromotion = () => {
  const [data, setData] = useState<PrPromotionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPromotions = async (includeInactive = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await prPromotionAPI.listPromotions(includeInactive);
      setData(result);
    } catch (err) {
      console.error('Error fetching promotions:', err);
      setError('ไม่สามารถดึงข้อมูลโปรโมชันได้');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivePromotions = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await prPromotionAPI.listActivePromotions();
      setData(result);
    } catch (err) {
      console.error('Error fetching active promotions:', err);
      setError('ไม่สามารถดึงข้อมูลโปรโมชันที่ใช้งานได้');
    } finally {
      setLoading(false);
    }
  };

  const getPromotion = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      return await prPromotionAPI.getPromotion(id);
    } catch (err) {
      console.error('Error fetching promotion:', err);
      setError('ไม่สามารถดึงข้อมูลโปรโมชันได้');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createPromotion = async (
    payload: PrPromotionUpsertPayload,
  ) => {
    setError(null);
    await prPromotionAPI.createPromotion(payload);
    await fetchPromotions();
  };

  const updatePromotion = async (
    id: number,
    payload: PrPromotionUpsertPayload,
  ) => {
    setError(null);
    await prPromotionAPI.updatePromotion(id, payload);
    await fetchPromotions();
  };

  const deletePromotion = async (id: number) => {
    setError(null);
    await prPromotionAPI.deletePromotion(id);
    await fetchPromotions();
  };

  const restorePromotion = async (id: number) => {
    setError(null);
    await prPromotionAPI.restorePromotion(id);
    await fetchPromotions();
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchPromotions,
    refetchActive: fetchActivePromotions,
    getPromotion,
    createPromotion,
    updatePromotion,
    deletePromotion,
    restorePromotion,
  };
};
