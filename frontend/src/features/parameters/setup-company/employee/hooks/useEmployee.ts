import { useState, useEffect } from 'react';
import { employeeApi } from '../services/employeeApi';
import type { EmployeeResult } from '../types';

export const useEmployee = () => {
  const [data, setData] = useState<EmployeeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await employeeApi.getEmployees();
      setData(result);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError('ไม่สามารถดึงข้อมูลพนักงานได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return { data, loading, error, refetch: fetchEmployees };
};
