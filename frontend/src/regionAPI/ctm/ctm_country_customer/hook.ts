import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmCountryAPI } from './api';
import type { CtmCountryRecord, CtmCountryUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmCountryUpsertPayload, CtmCountryRecord>(ctmCountryAPI, {
  getAll: 'listCountries',
  create: 'createCountry',
  update: 'updateCountry',
  delete: 'deleteCountry',
});

export const useCtmCountry = createCrudEntityHookWithAliases<CtmCountryUpsertPayload, CtmCountryRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
