import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmNationalityAPI } from './api';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmNationalityUpsertPayload, CtmNationalityRecord>(ctmNationalityAPI, {
  getAll: 'listNationalities',
  create: 'createNationality',
  update: 'updateNationality',
  delete: 'deleteNationality',
});

export const useCtmNationality = createCrudEntityHookWithAliases<CtmNationalityUpsertPayload, CtmNationalityRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
