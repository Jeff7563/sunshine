import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductConditionAPI } from './api';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductConditionUpsertPayload, PdProductConditionRecord>(pdProductConditionAPI, {
  getAll: 'listConditions',
  create: 'createCondition',
  update: 'updateCondition',
  delete: 'deleteCondition',
});

export const usePdProductCondition = createCrudEntityHookWithAliases<PdProductConditionUpsertPayload, PdProductConditionRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลสภาพได้',
  {
    create: 'createCondition',
    update: 'updateCondition',
    delete: 'deleteCondition',
  },
);
