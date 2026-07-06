import { useEffect, useState } from 'react';
import { pdProductGradeAPI } from './api';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

export const usePdProductGrade = () => {
  const [data, setData] = useState<PdProductGradeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await pdProductGradeAPI.listGrades();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเกรดได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createGrade = async (payload: PdProductGradeUpsertPayload) => {
    setError(null);
    try {
      const result = await pdProductGradeAPI.createGrade(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating grade:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateGrade = async (id: number, payload: PdProductGradeUpsertPayload) => {
    setError(null);
    try {
      await pdProductGradeAPI.updateGrade(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating grade:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteGrade = async (id: number) => {
    setError(null);
    try {
      await pdProductGradeAPI.deleteGrade(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting grade:', err);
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
    createGrade,
    updateGrade,
    deleteGrade,
  };
};
