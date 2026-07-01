import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductSizeAPI } from './api';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductSizeUpsertPayload, PdProductSizeRecord>(pdProductSizeAPI, {
  getAll: 'listSizes',
  create: 'createSize',
  update: 'updateSize',
  delete: 'deleteSize',
});

export const usePdProductSize = createCrudEntityHookWithAliases<PdProductSizeUpsertPayload, PdProductSizeRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลขนาดได้',
  {
    create: 'createSize',
    update: 'updateSize',
    delete: 'deleteSize',
  },
);
