import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';

export const pdProductStatusAPI = createPdLookupCrudApi<PdProductStatusRecord, PdProductStatusUpsertPayload>(
  '/api/pd/pd_product_setup_status/statuses',
  'status',
  {
    list: 'listStatuses',
    create: 'createStatus',
    update: 'updateStatus',
    delete: 'deleteStatus',
  },
);
