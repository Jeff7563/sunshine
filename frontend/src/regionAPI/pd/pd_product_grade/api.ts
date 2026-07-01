import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

export const pdProductGradeAPI = createPdLookupCrudApi<PdProductGradeRecord, PdProductGradeUpsertPayload>(
  '/api/pd/pd_product_setup_grade/grades',
  'grade',
  {
    list: 'listGrades',
    create: 'createGrade',
    update: 'updateGrade',
    delete: 'deleteGrade',
  },
);
