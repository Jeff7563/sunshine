import type { DepartmentFormData, DepartmentResult } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const departmentApi = {
  getAll: async (): Promise<DepartmentResult[]> => {
    const res = await fetch(`${API_URL}/company/departments`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch departments');
    return res.json();
  },

  create: async (data: DepartmentFormData): Promise<DepartmentResult> => {
    const res = await fetch(`${API_URL}/company/departments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create department');
    return res.json();
  },

  update: async (id: number, data: DepartmentFormData): Promise<DepartmentResult> => {
    const res = await fetch(`${API_URL}/company/departments/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update department');
    return res.json();
  },

  delete: async (id: number) => {
    const res = await fetch(`${API_URL}/company/departments/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete department');
    return res.json();
  },
};
