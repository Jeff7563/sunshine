import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductBrandAPI } from './api';
import type { PdProductBrandRecord, PdProductBrandUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductBrandUpsertPayload, PdProductBrandRecord>(pdProductBrandAPI, {
  getAll: 'listBrands',
  create: 'createBrand',
  update: 'updateBrand',
  delete: 'deleteBrand',
});

export const usePdProductBrand = createCrudEntityHookWithAliases<PdProductBrandUpsertPayload, PdProductBrandRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลยี่ห้อสินค้าได้',
  {
    create: 'createBrand',
    update: 'updateBrand',
    delete: 'deleteBrand',
  },
);
