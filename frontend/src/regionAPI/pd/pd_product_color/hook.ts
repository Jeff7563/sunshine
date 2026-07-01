import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductColorAPI } from './api';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductColorUpsertPayload, PdProductColorRecord>(pdProductColorAPI, {
  getAll: 'listColors',
  create: 'createColor',
  update: 'updateColor',
  delete: 'deleteColor',
});

export const usePdProductColor = createCrudEntityHookWithAliases<PdProductColorUpsertPayload, PdProductColorRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลสีได้',
  {
    create: 'createColor',
    update: 'updateColor',
    delete: 'deleteColor',
  },
);
