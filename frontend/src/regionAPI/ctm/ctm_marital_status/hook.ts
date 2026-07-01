import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmMaritalStatusAPI } from './api';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmMaritalStatusUpsertPayload, CtmMaritalStatusRecord>(ctmMaritalStatusAPI, {
  getAll: 'listMaritalStatuses',
  create: 'createMaritalStatus',
  update: 'updateMaritalStatus',
  delete: 'deleteMaritalStatus',
});

export const useCtmMaritalStatus = createCrudEntityHookWithAliases<CtmMaritalStatusUpsertPayload, CtmMaritalStatusRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
