import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmAddressTypeAPI } from './api';
import type { CtmAddressTypeRecord, CtmAddressTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmAddressTypeUpsertPayload, CtmAddressTypeRecord>(ctmAddressTypeAPI, {
  getAll: 'listAddressTypes',
  create: 'createAddressType',
  update: 'updateAddressType',
  delete: 'deleteAddressType',
});

export const useCtmAddressType = createCrudEntityHookWithAliases<CtmAddressTypeUpsertPayload, CtmAddressTypeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
