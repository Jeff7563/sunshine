import type { DistrictFormData, DistrictItem } from '../types';

const UI_DISTRICTS: DistrictFormData[] = [];

// Generate unique IDs for ui data
let nextId = 100;
let uiDistricts: DistrictItem[] = UI_DISTRICTS.map((d: any, idx: number) => ({
  ...d,
  district_id: idx + 1,
  id: idx + 1,
}));

export const districtApi = {
  getAll: async () => {
    return uiDistricts;
  },
  getByProvinceCode: async (provinceCode: string) => {
    if (!provinceCode) return [];
    return uiDistricts.filter((d) => d.province_code === provinceCode);
  },
  create: async (data: DistrictFormData) => {
    const newDistrict: DistrictItem = {
      ...data,
      district_id: nextId++,
      id: nextId++,
    };
    uiDistricts = [...uiDistricts, newDistrict];
    return newDistrict;
  },
  update: async (id: number, data: DistrictFormData) => {
    const index = uiDistricts.findIndex((d) => d.id === id);
    if (index === -1) throw new Error('District not found');
    const current = uiDistricts[index];
    if (!current) throw new Error('District not found');
    const updated: DistrictItem = { ...current, ...data };
    uiDistricts = uiDistricts.map((d) => (d.id === id ? updated : d));
    return updated;
  },
  delete: async (id: number) => {
    uiDistricts = uiDistricts.filter((d) => d.id !== id);
    return { success: true };
  },
};