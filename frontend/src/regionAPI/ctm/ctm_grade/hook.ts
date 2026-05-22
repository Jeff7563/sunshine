// RegionAPI: Hook layer
// File: ctm\ctm_grade\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useEffect, useState } from 'react';
import { ctmGradeAPI } from './api';
import type { CtmGradeRecord, CtmGradeUpsertPayload } from './types';

export const useCtmGrade = () => {
  const [data, setData] = useState<CtmGradeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGrades = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmGradeAPI.listGrades();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer grades:', err);
      setError('ไม่สามารถดึงข้อมูลเกรดลูกค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const createGrade = async (formData: CtmGradeUpsertPayload) => {
    setError(null);
    try {
      await ctmGradeAPI.createGrade(formData);
      await fetchGrades();
    } catch (err) {
      console.error('Error creating customer grade:', err);
      throw err;
    }
  };

  const updateGrade = async (id: number, formData: CtmGradeUpsertPayload) => {
    setError(null);
    try {
      await ctmGradeAPI.updateGrade(id, formData);
      await fetchGrades();
    } catch (err) {
      console.error('Error updating customer grade:', err);
      throw err;
    }
  };

  const deleteGrade = async (id: number) => {
    setError(null);
    try {
      await ctmGradeAPI.deleteGrade(id);
      await fetchGrades();
    } catch (err) {
      console.error('Error deleting customer grade:', err);
      throw err;
    }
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
