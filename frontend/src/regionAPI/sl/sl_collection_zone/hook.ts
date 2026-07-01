import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slCollectionZoneAPI } from './api';
import type { SlCollectionZoneFormData, SlCollectionZoneRecord } from './types';

export const useSlCollectionZone = createCrudEntityHook<SlCollectionZoneFormData, SlCollectionZoneRecord>(
  slCollectionZoneAPI,
  'ไม่สามารถดึงข้อมูลเขตบริหารหนี้ได้',
);

export { useSlCollectionZone as useCollectionZone };
