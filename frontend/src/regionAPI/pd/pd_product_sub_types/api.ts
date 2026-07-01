import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductSubTypesRecord, PdProductSubTypesUpsertPayload } from './types';

export const pdProductSubTypesAPI = createPdLookupCrudApi<PdProductSubTypesRecord, PdProductSubTypesUpsertPayload>(
  '/api/pd/pd_product_setup_sub_type/sub-types',
  'sub type',
  {
    list: 'listSubTypes',
    create: 'createSubType',
    update: 'updateSubType',
    delete: 'deleteSubType',
  },
);
