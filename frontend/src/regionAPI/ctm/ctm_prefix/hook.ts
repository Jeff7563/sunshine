import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmPrefixAPI } from './api';
import type { CtmPrefixRecord, CtmPrefixUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmPrefixUpsertPayload, CtmPrefixRecord>(ctmPrefixAPI, {
  getAll: 'listPrefixes',
  create: 'createPrefix',
  update: 'updatePrefix',
  delete: 'deletePrefix',
});

export const useCtmPrefix = createCrudEntityHookWithAliases<CtmPrefixUpsertPayload, CtmPrefixRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลคำนำหน้าชื่อได้',
  {
    create: 'createPrefix',
    update: 'updatePrefix',
    delete: 'deletePrefix',
  },
);
