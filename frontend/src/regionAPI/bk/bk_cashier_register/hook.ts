import { useCallback, useEffect, useState } from 'react';
import { bkCashierRegisterAPI } from './api';
import type { BkCashierRegisterFormData, BkCashierRegisterItem } from './types';

export const useBkCashierRegister = () => {
  const [data, setData] = useState<BkCashierRegisterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await bkCashierRegisterAPI.getCashierRegisters();
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching cashier registers:', err);
      setError('ไม่สามารถดึงข้อมูลเครื่องบันทึกเงินสดได้');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const create = async (form: BkCashierRegisterFormData) => {
    const row = await bkCashierRegisterAPI.createCashierRegister(form);
    await refetch();
    return row;
  };

  const update = async (id: number, form: BkCashierRegisterFormData) => {
    const row = await bkCashierRegisterAPI.updateCashierRegister(id, form);
    await refetch();
    return row;
  };

  const remove = async (id: number) => {
    await bkCashierRegisterAPI.deleteCashierRegister(id);
    await refetch();
  };

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch, create, update, delete: remove };
};

export { useBkCashierRegister as useSetupCashierRegister };
