import api from '@/middleware/http';

export interface BkCashierRegisterItem {
  cashier_register_id: number;
  id: number;
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details?: string;
  is_active: boolean;
}

export interface BkCashierRegisterFormData {
  branch_id: string;
  branch_name: string;
  register_id: string;
  register_name: string;
  details: string;
  is_active: boolean;
}

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendCashierRegister {
  cashier_register_id?: number;
  id?: number;
  branch_id?: string;
  branch_name?: string;
  register_id?: string;
  register_name?: string;
  details?: string;
  is_active?: boolean;
}

const mapRecord = (item: BackendCashierRegister): BkCashierRegisterItem => ({
  id: item.cashier_register_id ?? item.id ?? 0,
  cashier_register_id: item.cashier_register_id ?? item.id ?? 0,
  branch_id: item.branch_id ?? '',
  branch_name: item.branch_name ?? '',
  register_id: item.register_id ?? '',
  register_name: item.register_name ?? '',
  details: item.details,
  is_active: item.is_active ?? true,
});

const mapPayload = (data: BkCashierRegisterFormData) => ({
  branch_id: data.branch_id,
  branch_name: data.branch_name,
  register_id: data.register_id,
  register_name: data.register_name,
  details: data.details || null,
  is_active: data.is_active,
});

export const bkCashierRegisterAPI = {
  getCashierRegisters: async (): Promise<BkCashierRegisterItem[]> => {
    const res = await api.get<ApiResponse<BackendCashierRegister[]>>('/parameters/cashier-registers');
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapRecord);
  },

  createCashierRegister: async (data: BkCashierRegisterFormData): Promise<BkCashierRegisterItem> => {
    const res = await api.post<ApiResponse<BackendCashierRegister>>(
      '/parameters/cashier-registers',
      mapPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to create cashier register');
    return mapRecord(row);
  },

  updateCashierRegister: async (
    id: number,
    data: BkCashierRegisterFormData,
  ): Promise<BkCashierRegisterItem> => {
    const res = await api.put<ApiResponse<BackendCashierRegister>>(
      `/parameters/cashier-registers/${id}`,
      mapPayload(data),
    );
    const row = res.data?.data;
    if (!row) throw new Error('Failed to update cashier register');
    return mapRecord(row);
  },

  deleteCashierRegister: async (id: number): Promise<void> => {
    await api.delete(`/parameters/cashier-registers/${id}`);
  },
};

export { bkCashierRegisterAPI as cashierRegisterApi };
