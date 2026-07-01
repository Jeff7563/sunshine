import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

export const pdProductDesignStyleAPI = createPdLookupCrudApi<PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload>(
  '/api/pd/pd_product_setup_design_style/design-styles',
  'design style',
  {
    list: 'listDesignStyles',
    create: 'createDesignStyle',
    update: 'updateDesignStyle',
    delete: 'deleteDesignStyle',
  },
);
