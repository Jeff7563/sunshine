import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCollectionZone } from './queries';
import type { CollectionZoneItem, CollectionZoneFormData } from './types';

const collectionZoneFormSchema = z.object({
  zone_code: requiredText('กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด'),
  zone_name: requiredText('กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด'),
  tambon: requiredText('กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด'),
  amphoe: requiredText('กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด'),
  province: requiredText('กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด'),
});

const INITIAL_FORM: CollectionZoneFormData = {
  zone_code: '',
  zone_name: '',
  tambon: '',
  amphoe: '',
  province: '',
  is_active: true,
};

export const useCollectionZonePage = createSetupEntityPageHook<
  CollectionZoneItem,
  CollectionZoneFormData
>({
  useEntityHook: useCollectionZone,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['zone_code', 'zone_name', 'tambon', 'amphoe', 'province'],
  toFormData: (item) => ({
    zone_code: item.zone_code,
    zone_name: item.zone_name,
    tambon: item.tambon,
    amphoe: item.amphoe,
    province: item.province,
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(collectionZoneFormSchema, form),
  entityLabel: 'เขตบริหารหนี้',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
