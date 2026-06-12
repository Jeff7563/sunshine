// RegionAPI: Hook layer
// File: pd\pd_product_grade\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { pdProductGradeAPI } from './api';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

export const usePdProductGrade = () => {
  const [data, setData] = useState<PdProductGradeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGrades = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductGradeAPI.listGrades();
      setData(result);
    } catch (err) {
      console.error('Error fetching grades:', err);
      setError('ไม่สามารถดึงข้อมูลเกรดได้');
    } finally {
      setLoading(false);
    }
  };

  const createGrade = async (payload: PdProductGradeUpsertPayload) => {
    setError(null);
    const result = await pdProductGradeAPI.createGrade(payload);
    await fetchGrades();
    return result;
  };

  const updateGrade = async (id: number, payload: PdProductGradeUpsertPayload) => {
    setError(null);
    const result = await pdProductGradeAPI.updateGrade(id, payload);
    await fetchGrades();
    return result;
  };

  const deleteGrade = async (id: number) => {
    setError(null);
    await pdProductGradeAPI.deleteGrade(id);
    await fetchGrades();
  };

  useEffect(() => {
    fetchGrades();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchGrades,
    createGrade,
    updateGrade,
    deleteGrade,
  };
};
