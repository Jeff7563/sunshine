import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

export const pdProductSizeAPI = createPdLookupCrudApi<PdProductSizeRecord, PdProductSizeUpsertPayload>(
  '/api/pd/pd_product_setup_size/sizes',
  'size',
  {
    list: 'listSizes',
    create: 'createSize',
    update: 'updateSize',
    delete: 'deleteSize',
  },
);
