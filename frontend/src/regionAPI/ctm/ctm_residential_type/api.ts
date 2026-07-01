import { createCtmCrudApi } from '../createCtmCrudApi';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';

interface BackendCtmResidentialType {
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
  created_at?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  updated_by?: string | null;
}

const toCtmResidentialTypeRecord = (item: BackendCtmResidentialType): CtmResidentialTypeRecord => ({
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
  created_at: item.created_at,
  created_by: item.created_by,
  updated_at: item.updated_at,
  updated_by: item.updated_by,
});

export const ctmResidentialTypeAPI = createCtmCrudApi<BackendCtmResidentialType, CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload>(
  '/api/ctm/customer-residential-types',
  'customer residential types',
  {
    getAll: 'listResidentialTypes',
    create: 'createResidentialType',
    update: 'updateResidentialType',
    delete: 'deleteResidentialType',
  },
  toCtmResidentialTypeRecord,
);
