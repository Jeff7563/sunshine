import { createCtmCrudApi } from '../createCtmCrudApi';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';

interface BackendCtmComplimentaryItem {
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

const toCtmComplimentaryItemRecord = (item: BackendCtmComplimentaryItem): CtmComplimentaryItemRecord => ({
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

export const ctmComplimentaryItemAPI = createCtmCrudApi<BackendCtmComplimentaryItem, CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload>(
  '/api/ctm/customer-complimentary-items',
  'customer complimentary items',
  {
    getAll: 'listComplimentaryItems',
    create: 'createComplimentaryItem',
    update: 'updateComplimentaryItem',
    delete: 'deleteComplimentaryItem',
  },
  toCtmComplimentaryItemRecord,
);
