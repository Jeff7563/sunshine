import type { ProvinceFormData, ProvinceItem } from '../types';

const UI_PROVINCES: ProvinceFormData[] = [];

// Generate unique IDs for ui data
let nextId = 100;
let uiProvinces: ProvinceItem[] = UI_PROVINCES.map((p: any, idx: number) => ({
  ...p,
  province_id: idx + 1,
  id: idx + 1,
}));

export const provinceApi = {
  getAll: async () => {
    return uiProvinces;
  },
  create: async (data: ProvinceFormData) => {
    const newProvince: ProvinceItem = {
      ...data,
      province_id: nextId++,
      id: nextId++,
    };
    uiProvinces = [...uiProvinces, newProvince];
    return newProvince;
  },
  update: async (id: number, data: ProvinceFormData) => {
    const index = uiProvinces.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Province not found');
    const current = uiProvinces[index];
    if (!current) throw new Error('Province not found');
    const updated: ProvinceItem = { ...current, ...data };
    uiProvinces = uiProvinces.map((p) => (p.id === id ? updated : p));
    return updated;
  },
  delete: async (id: number) => {
    uiProvinces = uiProvinces.filter((p) => p.id !== id);
    return { success: true };
  },
};