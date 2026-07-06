import { useEffect, useState } from 'react';
import { ctmGradeAPI } from './api';
import type { CtmGradeRecord, CtmGradeUpsertPayload } from './types';

export const useCtmGrade = () => {
  const [data, setData] = useState<CtmGradeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmGradeAPI.listGrades();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลเกรดลูกค้าได้');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createGrade = async (payload: CtmGradeUpsertPayload) => {
    setError(null);
    try {
      const result = await ctmGradeAPI.createGrade(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating grade:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateGrade = async (id: number, payload: CtmGradeUpsertPayload) => {
    setError(null);
    try {
      await ctmGradeAPI.updateGrade(id, payload);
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
      await ctmGradeAPI.deleteGrade(id);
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
