import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductStatusAPI } from './api';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductStatusUpsertPayload, PdProductStatusRecord>(pdProductStatusAPI, {
  getAll: 'listStatuses',
  create: 'createStatus',
  update: 'updateStatus',
  delete: 'deleteStatus',
});

export const usePdProductStatus = createCrudEntityHookWithAliases<PdProductStatusUpsertPayload, PdProductStatusRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลสถานะได้',
  {
    create: 'createStatus',
    update: 'updateStatus',
    delete: 'deleteStatus',
  },
);
