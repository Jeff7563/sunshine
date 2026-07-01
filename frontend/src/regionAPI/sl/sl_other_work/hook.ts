import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slOtherWorkAPI } from './api';
import type { SlOtherWorkFormData, SlOtherWorkRecord } from './types';

export const useSlOtherWork = createCrudEntityHook<SlOtherWorkFormData, SlOtherWorkRecord>(
  slOtherWorkAPI,
  'ไม่สามารถดึงข้อมูลงานอื่นๆ ได้',
);

export { useSlOtherWork as useOtherWork };
