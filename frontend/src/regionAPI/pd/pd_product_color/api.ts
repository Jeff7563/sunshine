import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

export const pdProductColorAPI = createPdLookupCrudApi<PdProductColorRecord, PdProductColorUpsertPayload>(
  '/api/pd/pd_product_setup_color/colors',
  'color',
  {
    list: 'listColors',
    create: 'createColor',
    update: 'updateColor',
    delete: 'deleteColor',
  },
);
