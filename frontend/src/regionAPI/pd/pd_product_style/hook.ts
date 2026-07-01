import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductStyleAPI } from './api';
import type { PdProductStyleRecord, PdProductStyleUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductStyleUpsertPayload, PdProductStyleRecord>(pdProductStyleAPI, {
  getAll: 'listStyles',
  create: 'createStyle',
  update: 'updateStyle',
  delete: 'deleteStyle',
});

export const usePdProductStyle = createCrudEntityHookWithAliases<PdProductStyleUpsertPayload, PdProductStyleRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลรูปแบบสินค้าได้',
  {
    create: 'createStyle',
    update: 'updateStyle',
    delete: 'deleteStyle',
  },
);
