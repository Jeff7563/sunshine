import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmAgeRangeAPI } from './api';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmAgeRangeUpsertPayload, CtmAgeRangeRecord>(ctmAgeRangeAPI, {
  getAll: 'listAgeRanges',
  create: 'createAgeRange',
  update: 'updateAgeRange',
  delete: 'deleteAgeRange',
});

export const useCtmAgeRange = createCrudEntityHookWithAliases<CtmAgeRangeUpsertPayload, CtmAgeRangeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
