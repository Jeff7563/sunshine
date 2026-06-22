// RegionAPI: Hook layer
// File: pd\pd_product_setup_segment\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductSegmentAPI } from './api';
import type {
  PdProductSegmentRecord,
  PdProductSegmentUpsertPayload,
} from './types';

export const usePdProductSegment = () => {
  const [data, setData] = useState<PdProductSegmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSegments = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductSegmentAPI.listSegments();
      setData(result);
    } catch (err) {
      console.error('Error fetching Segments:', err);
      setError('ไม่สามารถดึงข้อมูล Segment ได้');
    } finally {
      setLoading(false);
    }
  };

  const createSegment = async (
    payload: PdProductSegmentUpsertPayload,
  ) => {
    setError(null);
    await pdProductSegmentAPI.createSegment(payload);
    await fetchSegments();
  };

  const updateSegment = async (
    id: number,
    payload: PdProductSegmentUpsertPayload,
  ) => {
    setError(null);
    await pdProductSegmentAPI.updateSegment(id, payload);
    await fetchSegments();
  };

  const deleteSegment = async (id: number) => {
    setError(null);
    await pdProductSegmentAPI.deleteSegment(id);
    await fetchSegments();
  };

  useEffect(() => {
    fetchSegments();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchSegments,
    createSegment,
    updateSegment,
    deleteSegment,
  };
};
