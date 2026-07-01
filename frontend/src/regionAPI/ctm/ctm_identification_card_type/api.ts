import { createCtmCrudApi } from '../createCtmCrudApi';
import type { CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload } from './types';

interface BackendCtmIdentificationCardType {
  id: number;
  code: string;
  name: string;
  score?: number;
  remark?: string;
  is_active?: boolean;
  min_age?: number;
  max_age?: number;
  min_income?: number;
  max_income?: number;
}

const toCtmIdentificationCardTypeRecord = (item: BackendCtmIdentificationCardType): CtmIdentificationCardTypeRecord => ({
  id: item.id,
  code: item.code,
  name: item.name,
  score: item.score,
  remark: item.remark || '',
  is_active: item.is_active,
  min_age: item.min_age,
  max_age: item.max_age,
  min_income: item.min_income,
  max_income: item.max_income,
});

export const ctmIdentificationCardTypeAPI = createCtmCrudApi<BackendCtmIdentificationCardType, CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload>(
  '/api/ctm/customer-identification-card-types',
  'customer identification card types',
  {
    getAll: 'listIdentificationCardTypes',
    create: 'createIdentificationCardType',
    update: 'updateIdentificationCardType',
    delete: 'deleteIdentificationCardType',
  },
  toCtmIdentificationCardTypeRecord,
);
