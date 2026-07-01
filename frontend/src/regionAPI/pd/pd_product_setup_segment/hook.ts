import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductSegmentAPI } from './api';
import type { PdProductSegmentRecord, PdProductSegmentUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductSegmentUpsertPayload, PdProductSegmentRecord>(pdProductSegmentAPI, {
  getAll: 'listSegments',
  create: 'createSegment',
  update: 'updateSegment',
  delete: 'deleteSegment',
});

export const usePdProductSegment = createCrudEntityHookWithAliases<PdProductSegmentUpsertPayload, PdProductSegmentRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูล Segment ได้',
  {
    create: 'createSegment',
    update: 'updateSegment',
    delete: 'deleteSegment',
  },
);
