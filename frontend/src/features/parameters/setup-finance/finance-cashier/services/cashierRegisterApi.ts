import type { CashierRegisterFormData, CashierRegisterItem } from '../types';
import { CASHIER_REGISTER_MOCK_DATA } from '../mocks/lookupData';

interface BackendCashierRegister {
  cashier_register_id?: number;
  branch_id?: string;
  branch_name?: string;
  register_id?: string;
  register_name?: string;
  details?: string;
  is_active?: boolean;
}

const mapToCashierRegisterResult = (item: BackendCashierRegister): CashierRegisterItem => ({
  id: item.cashier_register_id ?? 0,
  cashier_register_id: item.cashier_register_id ?? 0,
  branch_id: item.branch_id ?? '',
  branch_name: item.branch_name ?? '',
  register_id: item.register_id ?? '',
  register_name: item.register_name ?? '',
  details: item.details,
  is_active: item.is_active ?? true,
});

const mapToBackendPayload = (data: CashierRegisterFormData): BackendCashierRegister => ({
  branch_id: data.branch_id,
  branch_name: data.branch_name,
  register_id: data.register_id,
  register_name: data.register_name,
  details: data.details || '',
  is_active: data.is_active,
});

// Mock data storage (in-memory)
let mockRegisters: BackendCashierRegister[] = [...CASHIER_REGISTER_MOCK_DATA];
let nextId = Math.max(...mockRegisters.map((r) => r.cashier_register_id ?? 0)) + 1;

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const cashierRegisterApi = {
  getCashierRegisters: async (): Promise<CashierRegisterItem[]> => {
    await delay(300);
    const rows = Array.isArray(mockRegisters) ? mockRegisters : [];
    return rows.map(mapToCashierRegisterResult);
  },

  createCashierRegister: async (data: CashierRegisterFormData): Promise<CashierRegisterItem> => {
    await delay(300);

    const newRegister: BackendCashierRegister = {
      cashier_register_id: nextId++,
      ...mapToBackendPayload(data),
    };

    mockRegisters.push(newRegister);
    return mapToCashierRegisterResult(newRegister);
  },

  updateCashierRegister: async (id: number, data: CashierRegisterFormData): Promise<CashierRegisterItem> => {
    await delay(300);

    const index = mockRegisters.findIndex((item) => item.cashier_register_id === id);
    if (index === -1) {
      throw new Error('Cashier register not found');
    }

    mockRegisters[index] = {
      ...mockRegisters[index],
      cashier_register_id: id,
      ...mapToBackendPayload(data),
    };

    return mapToCashierRegisterResult(mockRegisters[index]);
  },

  deleteCashierRegister: async (id: number): Promise<void> => {
    await delay(300);

    const index = mockRegisters.findIndex((item) => item.cashier_register_id === id);
    if (index === -1) {
      throw new Error('Cashier register not found');
    }

    mockRegisters.splice(index, 1);
  },
};