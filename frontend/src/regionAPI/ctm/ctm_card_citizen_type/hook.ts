import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmCardCitizenTypeAPI } from './api';
import type { CtmCardCitizenTypeRecord, CtmCardCitizenTypeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmCardCitizenTypeUpsertPayload, CtmCardCitizenTypeRecord>(ctmCardCitizenTypeAPI, {
  getAll: 'listCardCitizenTypes',
  create: 'createCardCitizenType',
  update: 'updateCardCitizenType',
  delete: 'deleteCardCitizenType',
});

export const useCtmCardCitizenType = createCrudEntityHookWithAliases<CtmCardCitizenTypeUpsertPayload, CtmCardCitizenTypeRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
