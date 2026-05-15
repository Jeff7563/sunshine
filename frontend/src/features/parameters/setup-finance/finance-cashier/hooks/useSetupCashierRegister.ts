import { useEffect, useState } from 'react';
import { cashierRegisterApi } from '../services/cashierRegisterApi';
import type { CashierRegisterItem } from '../types';

export const useSetupCashierRegister = () => {
  const [data, setData] = useState<CashierRegisterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCashierRegisters = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await cashierRegisterApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching cashier registers:', err);
      setError('ไม่สามารถดึงข้อมูลแคชเชียร์ได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCashierRegisters();
  }, []);

  return { data, loading, error, refetch: fetchCashierRegisters };
};