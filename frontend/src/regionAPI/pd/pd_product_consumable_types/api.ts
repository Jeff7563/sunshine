import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';

export const pdProductConsumableTypesAPI = createPdLookupCrudApi<PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload>(
  '/api/pd-product-consumable-types',
  'consumable',
  {
    list: 'listConsumables',
    create: 'createConsumable',
    update: 'updateConsumable',
    delete: 'deleteConsumable',
  },
);
