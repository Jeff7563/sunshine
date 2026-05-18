import { useEffect, useState } from 'react';
import { customerGroupApi } from '../services/customerGroupApi';
import type { CustomerGroupResult } from '../types';

export const useCustomerGroup = () => {
  const [data, setData] = useState<CustomerGroupResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomerGroups = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await customerGroupApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching customer groups:', err);
      setError('ไม่สามารถดึงข้อมูลกลุ่มลูกค้าได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerGroups();
  }, []);

  return { data, loading, error, refetch: fetchCustomerGroups };
};