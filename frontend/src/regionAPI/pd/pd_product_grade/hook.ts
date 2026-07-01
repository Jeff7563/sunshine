import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductGradeAPI } from './api';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductGradeUpsertPayload, PdProductGradeRecord>(pdProductGradeAPI, {
  getAll: 'listGrades',
  create: 'createGrade',
  update: 'updateGrade',
  delete: 'deleteGrade',
});

export const usePdProductGrade = createCrudEntityHookWithAliases<PdProductGradeUpsertPayload, PdProductGradeRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลเกรดได้',
  {
    create: 'createGrade',
    update: 'updateGrade',
    delete: 'deleteGrade',
  },
);
