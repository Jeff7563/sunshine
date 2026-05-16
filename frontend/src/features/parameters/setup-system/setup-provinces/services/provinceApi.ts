import { MOCK_PROVINCES } from '../../../../../mocks/stockData';
import type { ProvinceFormData, ProvinceItem } from '../types';

// Generate unique IDs for mock data
let nextId = 100;
let mockProvinces: ProvinceItem[] = MOCK_PROVINCES.map((p: any, idx: number) => ({
  ...p,
  province_id: idx + 1,
  id: idx + 1,
}));

export const provinceApi = {
  getAll: async () => {
    return mockProvinces;
  },
  create: async (data: ProvinceFormData) => {
    const newProvince: ProvinceItem = {
      ...data,
      province_id: nextId++,
      id: nextId++,
    };
    mockProvinces = [...mockProvinces, newProvince];
    return newProvince;
  },
  update: async (id: number, data: ProvinceFormData) => {
    const index = mockProvinces.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Province not found');
    const updated: ProvinceItem = { ...mockProvinces[index], ...data };
    mockProvinces = mockProvinces.map((p) => (p.id === id ? updated : p));
    return updated;
  },
  delete: async (id: number) => {
    mockProvinces = mockProvinces.filter((p) => p.id !== id);
    return { success: true };
  },
};