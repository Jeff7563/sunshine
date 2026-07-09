import { ProductSetupSegmentRecord } from '@/regionAPI/pd/pd_product_setup_segment/types';
import { useEffect, useState } from 'react';
import { pdProductSegmentAPI } from './api';
import type { PdProductsegmentRecord, PdProductSegmentUpsertPayload } from './types';

export const usePdProductSegment = () => {
  const [data, setData] = useState<ProductSetupSegmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSegmentAPI.listSegments();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูล Segment ได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createSegment = async (payload: PdProductSegmentUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductSegmentAPI.createSegment(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating segment:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateSegment = async (id: number, payload: PdProductSegmentUpsertPayload) => {
    setError(null);
    try {
      await pdProductSegmentAPI.updateSegment(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating segment:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteSegment = async (id: number) => {
    setError(null);
    try {
      await pdProductSegmentAPI.deleteSegment(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting segment:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchItems,
    createSegment,
    updateSegment,
    deleteSegment,
  };
};
