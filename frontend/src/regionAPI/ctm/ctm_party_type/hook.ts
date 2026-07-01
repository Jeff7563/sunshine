import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmPartyTypeAPI } from './api';
import type { CtmPartyTypeRecord, CtmPartyTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmPartyTypeUpsertPayload, CtmPartyTypeRecord>(ctmPartyTypeAPI, {
  getAll: 'listPartyTypes',
  create: 'createPartyType',
  update: 'updatePartyType',
  delete: 'deletePartyType',
});

export const useCtmPartyType = createCrudEntityHookWithAliases<CtmPartyTypeUpsertPayload, CtmPartyTypeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
