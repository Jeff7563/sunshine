import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductStyleRecord, PdProductStyleUpsertPayload } from './types';

export const pdProductStyleAPI = createPdLookupCrudApi<PdProductStyleRecord, PdProductStyleUpsertPayload>(
  '/api/pd-product-styles',
  'style',
  {
    list: 'listStyles',
    create: 'createStyle',
    update: 'updateStyle',
    delete: 'deleteStyle',
  },
);
