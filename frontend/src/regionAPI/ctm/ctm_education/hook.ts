import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmEducationAPI } from './api';
import type { CtmEducationRecord, CtmEducationUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmEducationUpsertPayload, CtmEducationRecord>(ctmEducationAPI, {
  getAll: 'listEducations',
  create: 'createEducation',
  update: 'updateEducation',
  delete: 'deleteEducation',
});

export const useCtmEducation = createCrudEntityHookWithAliases<CtmEducationUpsertPayload, CtmEducationRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
