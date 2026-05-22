import type { EmployeeFormData, EmployeeResult } from '../types';
import { API_URL, getHeaders } from '@/regionAPI/og';
import { MOCK_STAFF as UI_STAFF } from '@/mocks/organization';

export const employeeApi = {
  getAll: async (): Promise<EmployeeResult[]> => {
    try {
      const res = await fetch(`${API_URL}/company/employees`, { headers: getHeaders() });
      if (!res.ok) throw new Error('Failed to fetch employees');
      const data = await res.json();
      const finalData = Array.isArray(data) ? data : (data?.data && Array.isArray(data.data) ? data.data : []);
      return finalData.length > 0 ? finalData : (UI_STAFF as any);
    } catch (error) {
      console.warn('Backend unavailable or invalid data, using UI_STAFF');
      return UI_STAFF as any;
    }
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


