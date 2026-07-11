import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { BkCashierRegisterFormData, BkCashierRegisterItem } from './types';

interface CashierRegisterResponse {
  cashier_register_id?: number;
  id?: number;
  branch_id?: string;
  branch_name?: string;
  register_id?: string;
  register_name?: string;
  details?: string;
  is_active?: boolean;
}

const mapRecord = (item: CashierRegisterResponse): BkCashierRegisterItem => ({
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

const ENDPOINT = '/parameters/cashier-registers';

export const bkCashierRegisterAPI = {
  getCashierRegisters: async (): Promise<BkCashierRegisterItem[]> => {
    const res = await requestJson<ApiResponse<CashierRegisterResponse[]> | CashierRegisterResponse[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch cashier registers',
    );
    return unwrapRows(res).map(mapRecord);
  },

  createCashierRegister: async (data: BkCashierRegisterFormData): Promise<BkCashierRegisterItem> => {
    const res = await requestJson<ApiResponse<CashierRegisterResponse> | CashierRegisterResponse>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(mapPayload(data)) },
      'Failed to create cashier register',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create cashier register');
    return mapRecord(row);
  },

  updateCashierRegister: async (
    id: number,
    data: BkCashierRegisterFormData,
  ): Promise<BkCashierRegisterItem> => {
    const res = await requestJson<ApiResponse<CashierRegisterResponse> | CashierRegisterResponse>(
      `${ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(mapPayload(data)) },
      'Failed to update cashier register',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update cashier register');
    return mapRecord(row);
  },

  deleteCashierRegister: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete cashier register',
    );
  },
};

export { bkCashierRegisterAPI as cashierRegisterApi };
