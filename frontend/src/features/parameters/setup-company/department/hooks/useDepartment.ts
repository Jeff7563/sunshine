import { useState, useEffect } from 'react';
import { departmentApi } from '../services/departmentApi';

export interface DepartmentResult {
  deptId: number;
  deptName: string;
  orgType: string;
  remark: string;
  isActive: boolean;
}

export const useDepartment = () => {
  const [data, setData] = useState<DepartmentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await departmentApi.getDepartments();
      setData(result);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError('ไม่สามารถดึงข้อมูลแผนกได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  return { data, loading, error, refetch: fetchDepartments };
};
