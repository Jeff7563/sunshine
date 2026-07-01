import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ctmGroupAPI } from './api';
import type { CtmGroupRecord, CtmGroupUpsertPayload } from './types';

const crudApi = adaptCrudApi<CtmGroupUpsertPayload, CtmGroupRecord>(ctmGroupAPI, {
  getAll: 'listGroups',
  create: 'createGroup',
  update: 'updateGroup',
  delete: 'deleteGroup',
});

export const useCtmGroup = createCrudEntityHookWithAliases<CtmGroupUpsertPayload, CtmGroupRecord>(
  crudApi,
  'ไม่สามารถดึงข้อมูลกลุ่มลูกค้าได้',
  {
    create: 'createGroup',
    update: 'updateGroup',
    delete: 'deleteGroup',
  },
);
