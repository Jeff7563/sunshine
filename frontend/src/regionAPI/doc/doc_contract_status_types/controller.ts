import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useDocContractStatusType } from './queries';
import type { DocContractStatusTypeRecord, DocContractStatusTypeUpsertPayload } from './types';

const contractStatusTypeFormSchema = z.object({
  code: requiredText('กรุณาระบุรหัสสถานะและคำอธิบายสถานะ'),
  name: requiredText('กรุณาระบุรหัสสถานะและคำอธิบายสถานะ'),
});

const INITIAL_FORM: DocContractStatusTypeUpsertPayload = {
  code: '',
  name: '',
  remark: 'notify',
  is_active: true,
};

export const useContractStatusTypePage = createSetupEntityPageHook<
  DocContractStatusTypeRecord,
  DocContractStatusTypeUpsertPayload
>({
  useEntityHook: useDocContractStatusType,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['code', 'name', 'remark'],
  toFormData: (item) => ({
    code: item.code,
    name: item.name,
    remark: item.remark || 'notify',
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(contractStatusTypeFormSchema, form),
  entityLabel: 'สถานะสัญญา',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
