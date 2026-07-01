import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmCareerAPI } from './api';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmCareerUpsertPayload, CtmCareerRecord>(ctmCareerAPI, {
  getAll: 'listCareers',
  create: 'createCareer',
  update: 'updateCareer',
  delete: 'deleteCareer',
});

export const useCtmCareer = createCrudEntityHookWithAliases<CtmCareerUpsertPayload, CtmCareerRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
