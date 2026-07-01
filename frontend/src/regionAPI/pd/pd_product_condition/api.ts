import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductConditionRecord, PdProductConditionUpsertPayload } from './types';

export const pdProductConditionAPI = createPdLookupCrudApi<PdProductConditionRecord, PdProductConditionUpsertPayload>(
  '/api/pd/pd_product_setup_condition/conditions',
  'condition',
  {
    list: 'listConditions',
    create: 'createCondition',
    update: 'updateCondition',
    delete: 'deleteCondition',
  },
);
