import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmOccupationGroupAPI } from './api';
import type { CtmOccupationGroupRecord, CtmOccupationGroupUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmOccupationGroupUpsertPayload, CtmOccupationGroupRecord>(ctmOccupationGroupAPI, {
  getAll: 'listOccupationGroups',
  create: 'createOccupationGroup',
  update: 'updateOccupationGroup',
  delete: 'deleteOccupationGroup',
});

export const useCtmOccupationGroup = createCrudEntityHookWithAliases<CtmOccupationGroupUpsertPayload, CtmOccupationGroupRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
