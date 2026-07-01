import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload } from './types';

export const pdProductDiscontinuedTypesAPI = createPdLookupCrudApi<PdProductDiscontinuedTypesRecord, PdProductDiscontinuedTypesUpsertPayload>(
  '/api/pd-product-discontinued-types',
  'discontinued type',
  {
    list: 'listDiscontinuedTypes',
    create: 'createDiscontinuedType',
    update: 'updateDiscontinuedType',
    delete: 'deleteDiscontinuedType',
  },
);
