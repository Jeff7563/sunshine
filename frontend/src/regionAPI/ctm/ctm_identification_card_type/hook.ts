import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmIdentificationCardTypeAPI } from './api';
import type { CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmIdentificationCardTypeUpsertPayload, CtmIdentificationCardTypeRecord>(ctmIdentificationCardTypeAPI, {
  getAll: 'listIdentificationCardTypes',
  create: 'createIdentificationCardType',
  update: 'updateIdentificationCardType',
  delete: 'deleteIdentificationCardType',
});

export const useCtmIdentificationCardType = createCrudEntityHookWithAliases<CtmIdentificationCardTypeUpsertPayload, CtmIdentificationCardTypeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
