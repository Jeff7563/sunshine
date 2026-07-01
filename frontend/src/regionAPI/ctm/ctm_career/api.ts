import { createCtmCrudApi } from '../createCtmCrudApi';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';

interface BackendCtmCareer {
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
  company_os_id?: number | null;
  occupation_group_id?: number | null;
}

const toCtmCareerRecord = (item: BackendCtmCareer): CtmCareerRecord => ({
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
  company_os_id: item.company_os_id,
  occupation_group_id: item.occupation_group_id,
});

export const ctmCareerAPI = createCtmCrudApi<BackendCtmCareer, CtmCareerRecord, CtmCareerUpsertPayload>(
  '/api/ctm/customer-careers',
  'customer careers',
  {
    getAll: 'listCareers',
    create: 'createCareer',
    update: 'updateCareer',
    delete: 'deleteCareer',
  },
  toCtmCareerRecord,
);
