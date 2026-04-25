import { useState, useEffect } from 'react';
import { employeeApi } from '../services/employeeApi';

export interface EmployeeResult {
  empId: number;
  joinedDate: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  nickName: string;
  deptId: number;
  branchId: number;
  username: string;
  password: string;
  roleId: number;
  isActive: boolean;
  closedDate: string;
  remark: string;
}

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
