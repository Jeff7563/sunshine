import { MOCK_SUB_DISTRICTS } from '../../../../../mocks/stockData';
import type { SubDistrictFormData, SubDistrictItem } from '../types';

// Generate unique IDs for mock data
let nextId = 100;
let mockSubDistricts: SubDistrictItem[] = MOCK_SUB_DISTRICTS.map((sd: any, idx: number) => ({
  ...sd,
  sub_district_id: idx + 1,
  id: idx + 1,
}));

export const subDistrictApi = {
  getAll: async () => {
    return mockSubDistricts;
  },
  getByDistrictCode: async (districtCode: string) => {
    if (!districtCode) return [];
    return mockSubDistricts.filter((sd) => sd.district_code === districtCode);
  },
  getByProvinceCode: async (provinceCode: string) => {
    if (!provinceCode) return [];
    return mockSubDistricts.filter((sd) => sd.province_code === provinceCode);
  },
  create: async (data: SubDistrictFormData) => {
    const newSubDistrict: SubDistrictItem = {
      ...data,
      sub_district_id: nextId++,
      id: nextId++,
    };
    mockSubDistricts = [...mockSubDistricts, newSubDistrict];
    return newSubDistrict;
  },
  update: async (id: number, data: SubDistrictFormData) => {
    const index = mockSubDistricts.findIndex((sd) => sd.id === id);
    if (index === -1) throw new Error('Sub-district not found');
    const updated: SubDistrictItem = { ...mockSubDistricts[index], ...data };
    mockSubDistricts = mockSubDistricts.map((sd) => (sd.id === id ? updated : sd));
    return updated;
  },
  delete: async (id: number) => {
    mockSubDistricts = mockSubDistricts.filter((sd) => sd.id !== id);
    return { success: true };
  },
};