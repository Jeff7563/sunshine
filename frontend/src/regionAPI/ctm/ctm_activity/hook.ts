import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmActivityAPI } from './api';
import type { CtmActivityRecord, CtmActivityUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmActivityUpsertPayload, CtmActivityRecord>(ctmActivityAPI, {
  getAll: 'listActivities',
  create: 'createActivity',
  update: 'updateActivity',
  delete: 'deleteActivity',
});

export const useCtmActivity = createCrudEntityHookWithAliases<CtmActivityUpsertPayload, CtmActivityRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
