import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmIncomeRangeAPI } from './api';
import type { CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmIncomeRangeUpsertPayload, CtmIncomeRangeRecord>(ctmIncomeRangeAPI, {
  getAll: 'listIncomeRanges',
  create: 'createIncomeRange',
  update: 'updateIncomeRange',
  delete: 'deleteIncomeRange',
});

export const useCtmIncomeRange = createCrudEntityHookWithAliases<CtmIncomeRangeUpsertPayload, CtmIncomeRangeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
