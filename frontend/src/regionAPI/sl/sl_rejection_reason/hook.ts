import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slRejectionReasonAPI } from './api';
import type { SlRejectionReasonFormData, SlRejectionReasonRecord } from './api';

export const useSlRejectionReason = createCrudEntityHook<SlRejectionReasonFormData, SlRejectionReasonRecord>(
  slRejectionReasonAPI,
  'ไม่สามารถดึงข้อมูลเหตุผลการปฏิเสธได้',
);

export { useSlRejectionReason as useRejectionReason };
