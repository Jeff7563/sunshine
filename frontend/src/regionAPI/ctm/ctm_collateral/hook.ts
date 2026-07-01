import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmCollateralAPI } from './api';
import type { CtmCollateralRecord, CtmCollateralUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmCollateralUpsertPayload, CtmCollateralRecord>(ctmCollateralAPI, {
  getAll: 'listCollaterals',
  create: 'createCollateral',
  update: 'updateCollateral',
  delete: 'deleteCollateral',
});

export const useCtmCollateral = createCrudEntityHookWithAliases<CtmCollateralUpsertPayload, CtmCollateralRecord>(
  crudApi,
  'Failed to fetch data',
  {
    create: 'createItem',
    update: 'updateItem',
    delete: 'deleteItem',
  },
);
