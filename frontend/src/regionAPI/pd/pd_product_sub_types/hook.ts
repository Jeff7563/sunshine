import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductSubTypesAPI } from './api';
import type { PdProductSubTypesRecord, PdProductSubTypesUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductSubTypesUpsertPayload, PdProductSubTypesRecord>(pdProductSubTypesAPI, {
  getAll: 'listSubTypes',
  create: 'createSubType',
  update: 'updateSubType',
  delete: 'deleteSubType',
});

export const usePdProductSubTypes = createCrudEntityHookWithAliases<PdProductSubTypesUpsertPayload, PdProductSubTypesRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลประเภทสินค้าย่อยได้',
  {
    create: 'createSubType',
    update: 'updateSubType',
    delete: 'deleteSubType',
  },
);
