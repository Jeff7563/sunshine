import type { EmployeeFormData, EmployeeResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const employeeApi = {
  getAll: async (): Promise<EmployeeResult[]> => {
    const res = await fetch(`${API_URL}/company/employees`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch employees');
    return res.json();
  },

  create: async (data: EmployeeFormData): Promise<EmployeeResult> => {
    const res = await fetch(`${API_URL}/company/employees`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create employee');
    return res.json();
  },

  update: async (employeeCode: string, data: EmployeeFormData): Promise<EmployeeResult> => {
    const res = await fetch(`${API_URL}/company/employees/${employeeCode}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update employee');
    return res.json();
  },

  delete: async (employeeCode: string) => {
    const res = await fetch(`${API_URL}/company/employees/${employeeCode}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete employee');
    return res.json();
  },
};
