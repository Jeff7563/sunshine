import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useOtherWork } from './queries';
import type { SlOtherWorkRecord, SlOtherWorkFormData } from './types';

const otherWorkFormSchema = z.object({
  branch_code: requiredText('กรุณากรอกสาขา รหัสสินค้า และรหัสการชำระเงิน'),
  product_code: requiredText('กรุณากรอกสาขา รหัสสินค้า และรหัสการชำระเงิน'),
  payment_code: requiredText('กรุณากรอกสาขา รหัสสินค้า และรหัสการชำระเงิน'),
});

const INITIAL_FORM: SlOtherWorkFormData = {
  branch_id: 0,
  branch_code: '',
  branch_name: '',
  product_code: '',
  product_name: '',
  uom: '',
  frt_rate: null,
  cost_per_unit: null,
  selling_price_per_unit: null,
  payment_code: '',
  payment_name: '',
  option: 'Y',
  remark: '',
  is_active: true,
};

export const useOtherWorkPage = createSetupEntityPageHook<SlOtherWorkRecord, SlOtherWorkFormData>({
  useEntityHook: useOtherWork,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['branch_name', 'product_code', 'product_name', 'payment_name'],
  toFormData: (item) => ({
    branch_id: item.branch_id,
    branch_code: item.branch_code,
    branch_name: item.branch_name,
    product_code: item.product_code,
    product_name: item.product_name,
    uom: item.uom,
    frt_rate: item.frt_rate,
    cost_per_unit: item.cost_per_unit,
    selling_price_per_unit: item.selling_price_per_unit,
    payment_code: item.payment_code,
    payment_name: item.payment_name,
    option: item.option,
    remark: item.remark,
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(otherWorkFormSchema, form),
  entityLabel: 'งานนอก/ของแถม',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
