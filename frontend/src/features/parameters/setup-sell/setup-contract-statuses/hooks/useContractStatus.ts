import { useEffect, useState } from 'react';
import { contractStatusApi } from '../services/contractStatusApi';
import type { ContractStatusResult } from '../types';

export const useContractStatus = () => {
  const [data, setData] = useState<ContractStatusResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await contractStatusApi.getAll();
      setData(result);
    } catch (error) {
      console.error('Error fetching contract statuses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, refetch: fetchData };
};
