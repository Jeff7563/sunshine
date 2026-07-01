import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductTypeAPI } from './api';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductTypeUpsertPayload, PdProductTypeRecord>(pdProductTypeAPI, {
  getAll: 'listProductTypes',
  create: 'createProductType',
  update: 'updateProductType',
  delete: 'deleteProductType',
});

export const usePdProductType = createCrudEntityHookWithAliases<PdProductTypeUpsertPayload, PdProductTypeRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลประเภทสินค้าได้',
  {
    create: 'createProductType',
    update: 'updateProductType',
    delete: 'deleteProductType',
  },
);
