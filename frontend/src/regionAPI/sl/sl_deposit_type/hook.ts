import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slDepositTypeAPI } from './api';
import type { SlDepositTypeFormData, SlDepositTypeRecord } from './types';

export const useSlDepositType = createCrudEntityHook<SlDepositTypeFormData, SlDepositTypeRecord>(
  slDepositTypeAPI,
  'ไม่สามารถดึงข้อมูลประเภทมัดจำได้',
);

export { useSlDepositType as useDepositType };
