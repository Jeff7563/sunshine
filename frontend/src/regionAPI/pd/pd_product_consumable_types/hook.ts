import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductConsumableTypesAPI } from './api';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductConsumableTypesUpsertPayload, PdProductConsumableTypesRecord>(pdProductConsumableTypesAPI, {
  getAll: 'listConsumables',
  create: 'createConsumable',
  update: 'updateConsumable',
  delete: 'deleteConsumable',
});

export const usePdProductConsumableTypes = createCrudEntityHookWithAliases<PdProductConsumableTypesUpsertPayload, PdProductConsumableTypesRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลประเภทวัสดุสิ้นเปลืองได้',
  {
    create: 'createConsumable',
    update: 'updateConsumable',
    delete: 'deleteConsumable',
  },
);
