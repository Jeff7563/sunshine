import type { SubDistrictFormData, SubDistrictItem } from '../types';

const UI_SUB_DISTRICTS: SubDistrictFormData[] = [];

// Generate unique IDs for ui data
let nextId = 100;
let uiSubDistricts: SubDistrictItem[] = UI_SUB_DISTRICTS.map((sd: any, idx: number) => ({
  ...sd,
  sub_district_id: idx + 1,
  id: idx + 1,
}));

export const subDistrictApi = {
  getAll: async () => {
    return uiSubDistricts;
  },
  getByDistrictCode: async (districtCode: string) => {
    if (!districtCode) return [];
    return uiSubDistricts.filter((sd) => sd.district_code === districtCode);
  },
  getByProvinceCode: async (provinceCode: string) => {
    if (!provinceCode) return [];
    return uiSubDistricts.filter((sd) => sd.province_code === provinceCode);
  },
  create: async (data: SubDistrictFormData) => {
    const newSubDistrict: SubDistrictItem = {
      ...data,
      sub_district_id: nextId++,
      id: nextId++,
    };
    uiSubDistricts = [...uiSubDistricts, newSubDistrict];
    return newSubDistrict;
  },
  update: async (id: number, data: SubDistrictFormData) => {
    const index = uiSubDistricts.findIndex((sd) => sd.id === id);
    if (index === -1) throw new Error('Sub-district not found');
    const current = uiSubDistricts[index];
    if (!current) throw new Error('Sub-district not found');
    const updated: SubDistrictItem = { ...current, ...data };
    uiSubDistricts = uiSubDistricts.map((sd) => (sd.id === id ? updated : sd));
    return updated;
  },
  delete: async (id: number) => {
    uiSubDistricts = uiSubDistricts.filter((sd) => sd.id !== id);
    return { success: true };
  },
};