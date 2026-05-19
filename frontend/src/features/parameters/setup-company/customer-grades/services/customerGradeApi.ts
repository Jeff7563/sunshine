import api from '../../../../../services/api';
import type { CustomerGrade, CustomerGradeFormData } from '../types';

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

interface BackendCustomerGrade {
  id: number;
  code: string;
  name: string;
  allow_credit: boolean;
  remark: string | null;
  is_active: boolean;
}

const mapToCustomerGrade = (item: BackendCustomerGrade): CustomerGrade => ({
  id: item.id,
  code: item.code,
  name: item.name,
  allow_credit: item.allow_credit,
  remark: item.remark ?? '',
  is_active: item.is_active,
});

export const customerGradeApi = {
  getAll: async (): Promise<CustomerGrade[]> => {
    const res = await api.get<ApiResponse<BackendCustomerGrade[]>>('/api/ctm/customer-grades');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToCustomerGrade);
  },

  create: async (payload: CustomerGradeFormData): Promise<CustomerGrade> => {
    const res = await api.post<ApiResponse<BackendCustomerGrade>>('/api/ctm/customer-grades', payload);
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create customer grade');
    return mapToCustomerGrade(row);
  },

  update: async (id: number, payload: CustomerGradeFormData): Promise<CustomerGrade> => {
    const res = await api.put<ApiResponse<BackendCustomerGrade>>(`/api/ctm/customer-grades/${id}`, payload);
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update customer grade');
    return mapToCustomerGrade(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/ctm/customer-grades/${id}`);
  },
};