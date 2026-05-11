import { useEffect, useState } from 'react';
import { expenseEntryApi } from '../services/expenseEntryApi';
import type { ExpenseEntryResult } from '../types';

export const useExpenseEntry = () => {
  const [data, setData] = useState<ExpenseEntryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenseEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await expenseEntryApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching expense entries:', err);
      setError('ไม่สามารถดึงข้อมูลค่าใช้จ่ายต่อรายได้ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenseEntries();
  }, []);

  return { data, loading, error, refetch: fetchExpenseEntries };
};
