import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmComplimentaryItemAPI } from './api';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmComplimentaryItemUpsertPayload, CtmComplimentaryItemRecord>(ctmComplimentaryItemAPI, {
  getAll: 'listComplimentaryItems',
  create: 'createComplimentaryItem',
  update: 'updateComplimentaryItem',
  delete: 'deleteComplimentaryItem',
});

export const useCtmComplimentaryItem = createCrudEntityHookWithAliases<CtmComplimentaryItemUpsertPayload, CtmComplimentaryItemRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
