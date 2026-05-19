import api from '../../../../../services/api';
import type { NamePrefix, NamePrefixFormData } from '../types';


interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

interface BackendNamePrefix {
  id: number;
  code: string;
  name: string;
  remark: string | null;
  is_active: boolean;
}

const mapToNamePrefixResult = (item: BackendNamePrefix): NamePrefix => ({
  id: item.id,
  code: item.code,
  name: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToBackendPayload = (data: NamePrefixFormData) => ({
  code: data.code,
  name: data.name,
  remark: data.remark ?? '',
  is_active: data.is_active ?? true,
});

export const namePrefixApi = {
  getAll: async (): Promise<NamePrefix[]> => {
    const res = await api.get<ApiResponse<BackendNamePrefix[]>>('/api/ctm/name-prefixes');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToNamePrefixResult);
  },

  create: async (data: NamePrefixFormData): Promise<NamePrefix> => {
    const res = await api.post<ApiResponse<BackendNamePrefix>>('/api/ctm/name-prefixes', mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create name prefix');
    return mapToNamePrefixResult(row);
  },

  update: async (id: number, data: NamePrefixFormData): Promise<NamePrefix> => {
    const res = await api.put<ApiResponse<BackendNamePrefix>>(`/api/ctm/name-prefixes/${id}`, mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update name prefix');
    return mapToNamePrefixResult(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/ctm/name-prefixes/${id}`);
  },
};