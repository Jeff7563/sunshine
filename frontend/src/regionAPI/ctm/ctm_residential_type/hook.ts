import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmResidentialTypeAPI } from './api';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmResidentialTypeUpsertPayload, CtmResidentialTypeRecord>(ctmResidentialTypeAPI, {
  getAll: 'listResidentialTypes',
  create: 'createResidentialType',
  update: 'updateResidentialType',
  delete: 'deleteResidentialType',
});

export const useCtmResidentialType = createCrudEntityHookWithAliases<CtmResidentialTypeUpsertPayload, CtmResidentialTypeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
