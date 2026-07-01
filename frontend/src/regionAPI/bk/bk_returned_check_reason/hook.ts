import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { bkReturnedCheckReasonAPI } from './api';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './api';

export const useBkReturnedCheckReason = createCrudEntityHook<
  BkReturnedCheckReasonFormData,
  BkReturnedCheckReason
>(bkReturnedCheckReasonAPI, 'ไม่สามารถดึงข้อมูลเหตุผลเช็คคืนได้');

export { useBkReturnedCheckReason as useSetupReturnedCheckReason };
