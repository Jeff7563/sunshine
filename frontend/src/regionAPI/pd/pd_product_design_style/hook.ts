import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { pdProductDesignStyleAPI } from './api';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

const crudApi = adaptCrudApi<PdProductDesignStyleUpsertPayload, PdProductDesignStyleRecord>(pdProductDesignStyleAPI, {
  getAll: 'listDesignStyles',
  create: 'createDesignStyle',
  update: 'updateDesignStyle',
  delete: 'deleteDesignStyle',
});

export const usePdProductDesignStyle = createCrudEntityHookWithAliases<PdProductDesignStyleUpsertPayload, PdProductDesignStyleRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลดีไซน์สไตล์ได้',
  {
    create: 'createDesignStyle',
    update: 'updateDesignStyle',
    delete: 'deleteDesignStyle',
  },
);
