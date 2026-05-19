import api from '../../../../../services/api';
import type { WarehouseFormData, WarehouseItem } from '../types';
import type { BranchItem } from '../../branch/types';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendWarehouse {
  id?: number;
  warehouse_id?: number;
  warehouse_code?: string;
  warehouse_name?: string;
  branch_id?: number;
  branch_name?: string;
  warehouse_type?: 'available_for_sale' | 'storage_only';
  remarks?: string;
  is_active?: boolean;
}

const mapToWarehouseResult = (item: BackendWarehouse): WarehouseItem => ({
  id: item.id ?? item.warehouse_id ?? 0,
  warehouse_id: item.warehouse_id,
  warehouse_code: item.warehouse_code ?? '',
  warehouse_name: item.warehouse_name ?? '',
  branch_id: item.branch_id ?? 0,
  branch_name: item.branch_name,
  warehouse_type: item.warehouse_type ?? 'available_for_sale',
  remarks: item.remarks,
  is_active: item.is_active ?? true,
});

const mapToBackendPayload = (data: WarehouseFormData) => ({
  warehouse_code: data.warehouse_code,
  warehouse_name: data.warehouse_name,
  branch_id: data.branch_id,
  warehouse_type: data.warehouse_type,
  remarks: data.remarks || '',
  is_active: data.is_active,
});

const USE_MOCK_DATA = true;
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 300));

export const warehouseApi = {
  getAll: async (): Promise<WarehouseItem[]> => {
    if (USE_MOCK_DATA) {
      await mockDelay();
      const { MOCK_WAREHOUSES } = await import('@/mocks');
      return MOCK_WAREHOUSES as any;
    }
    const res = await api.get<ApiResponse<BackendWarehouse[]>>('/organization/warehouses');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapToWarehouseResult);
  },

  create: async (data: WarehouseFormData): Promise<WarehouseItem> => {
    const res = await api.post<ApiResponse<BackendWarehouse>>('/organization/warehouses', mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create warehouse');
    return mapToWarehouseResult(row);
  },

  update: async (id: number, data: WarehouseFormData): Promise<WarehouseItem> => {
    const res = await api.put<ApiResponse<BackendWarehouse>>(`/organization/warehouses/${id}`, mapToBackendPayload(data));
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update warehouse');
    return mapToWarehouseResult(row);
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/organization/warehouses/${id}`);
  },

  getBranches: async (): Promise<BranchItem[]> => {
    const res = await api.get<ApiResponse<BranchItem[]>>('/organization/branches');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows;
  },
};