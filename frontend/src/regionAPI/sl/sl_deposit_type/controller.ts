import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useDepositType } from './queries';
import type { DepositTypeItem, DepositTypeFormData } from './types';

const depositTypeFormSchema = z.object({
  name: requiredText('กรุณาระบุชื่อประเภทเงินมัดจำ'),
});

const INITIAL_FORM: DepositTypeFormData = {
  code: '',
  name: '',
  is_active: true,
};

export const useDepositTypePage = createSetupEntityPageHook<DepositTypeItem, DepositTypeFormData>({
  useEntityHook: useDepositType,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['name', 'code'],
  toFormData: (item) => ({
    code: item.code ?? '',
    name: item.name,
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(depositTypeFormSchema, form),
  entityLabel: 'ประเภทเงินมัดจำ',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
