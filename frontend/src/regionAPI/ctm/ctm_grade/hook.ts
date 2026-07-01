import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmGradeAPI } from './api';
import type { CtmGradeRecord, CtmGradeUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmGradeUpsertPayload, CtmGradeRecord>(ctmGradeAPI, {
  getAll: 'listGrades',
  create: 'createGrade',
  update: 'updateGrade',
  delete: 'deleteGrade',
});

export const useCtmGrade = createCrudEntityHookWithAliases<CtmGradeUpsertPayload, CtmGradeRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลเกรดลูกค้าได้',
  {
    create: 'createGrade',
    update: 'updateGrade',
    delete: 'deleteGrade',
  },
);
