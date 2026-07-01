import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductDiscontinuedTypesAPI } from './api';
import type { PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductDiscontinuedTypesUpsertPayload, PdProductDiscontinuedTypesRecord>(pdProductDiscontinuedTypesAPI, {
  getAll: 'listDiscontinuedTypes',
  create: 'createDiscontinuedType',
  update: 'updateDiscontinuedType',
  delete: 'deleteDiscontinuedType',
});

export const usePdProductDiscontinuedTypes = createCrudEntityHookWithAliases<PdProductDiscontinuedTypesUpsertPayload, PdProductDiscontinuedTypesRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลประเภทสินค้าที่เลิกผลิตได้',
  {
    create: 'createDiscontinuedType',
    update: 'updateDiscontinuedType',
    delete: 'deleteDiscontinuedType',
  },
);
