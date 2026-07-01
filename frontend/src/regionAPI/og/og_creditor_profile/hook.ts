import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { ogCreditorProfileAPI } from './api';
import type { CreditorProfile, CreditorProfileFormData } from './api';

export const useOgCreditorProfile = createCrudEntityHook<CreditorProfileFormData, CreditorProfile>(
  ogCreditorProfileAPI,
  'ไม่สามารถดึงข้อมูลโปรไฟล์เจ้าหนี้ได้',
);
