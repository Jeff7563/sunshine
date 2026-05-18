import { MOCK_DISTRICTS } from '../../../../../mocks/stockData';
import type { DistrictFormData, DistrictItem } from '../types';

// Generate unique IDs for mock data
let nextId = 100;
let mockDistricts: DistrictItem[] = MOCK_DISTRICTS.map((d: any, idx: number) => ({
  ...d,
  district_id: idx + 1,
  id: idx + 1,
}));

export const districtApi = {
  getAll: async () => {
    return mockDistricts;
  },
  getByProvinceCode: async (provinceCode: string) => {
    if (!provinceCode) return [];
    return mockDistricts.filter((d) => d.province_code === provinceCode);
  },
  create: async (data: DistrictFormData) => {
    const newDistrict: DistrictItem = {
      ...data,
      district_id: nextId++,
      id: nextId++,
    };
    mockDistricts = [...mockDistricts, newDistrict];
    return newDistrict;
  },
  update: async (id: number, data: DistrictFormData) => {
    const index = mockDistricts.findIndex((d) => d.id === id);
    if (index === -1) throw new Error('District not found');
    const updated: DistrictItem = { ...mockDistricts[index], ...data };
    mockDistricts = mockDistricts.map((d) => (d.id === id ? updated : d));
    return updated;
  },
  delete: async (id: number) => {
    mockDistricts = mockDistricts.filter((d) => d.id !== id);
    return { success: true };
  },
};