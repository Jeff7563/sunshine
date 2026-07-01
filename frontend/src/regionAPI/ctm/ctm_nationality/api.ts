import { createCtmCrudApi } from '../createCtmCrudApi';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';

interface BackendCtmNationality {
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

const toCtmNationalityRecord = (item: BackendCtmNationality): CtmNationalityRecord => ({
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

export const ctmNationalityAPI = createCtmCrudApi<BackendCtmNationality, CtmNationalityRecord, CtmNationalityUpsertPayload>(
  '/api/ctm/customer-nationalities',
  'customer nationalities',
  {
    getAll: 'listNationalities',
    create: 'createNationality',
    update: 'updateNationality',
    delete: 'deleteNationality',
  },
  toCtmNationalityRecord,
);
