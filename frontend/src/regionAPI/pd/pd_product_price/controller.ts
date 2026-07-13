import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError } from '@/utils/schemas';
import type { StandardPriceChangeItem, StandardPriceChangeFormData } from './uiTypes';

const standardPriceChangeFormSchema = z
  .object({
    brand_id: z.union([z.string(), z.number()]).refine((val) => val !== '' && val !== 0, 'กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี'),
    model_id: z.union([z.string(), z.number()]).refine((val) => val !== '' && val !== 0, 'กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี'),
    design_id: z.union([z.string(), z.number()]).refine((val) => val !== '' && val !== 0, 'กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี'),
    color_id: z.union([z.string(), z.number()]).refine((val) => val !== '' && val !== 0, 'กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี'),
    new_price: z.union([z.number(), z.string()]).refine((val) => {
      const num = Number(val);
      return val !== '' && !Number.isNaN(num) && num > 0;
    }, 'กรุณาระบุราคาใหม่'),
  });

const INITIAL_FORM: StandardPriceChangeFormData = {
  brand_id: '',
  model_id: '',
  design_id: '',
  color_id: '',
  old_price: '',
  new_price: '',
  change_date: new Date().toISOString().split('T')[0] ?? '',
  remark: '',
  is_active: true,
};

export function useStandardPriceChangePage() {
  return useSetupCrud<StandardPriceChangeItem, StandardPriceChangeFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['id', 'brand_id', 'model_id', 'design_id', 'color_id', 'old_price', 'new_price', 'remark'],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      design_id: item.design_id,
      color_id: item.color_id,
      old_price: item.old_price || '',
      new_price: item.new_price || '',
      change_date: item.change_date ?? new Date().toISOString().split('T')[0] ?? '',
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: Number(form.brand_id) || 0,
      model_id: Number(form.model_id) || 0,
      design_id: Number(form.design_id) || 0,
      color_id: Number(form.color_id) || 0,
      old_price: (form.old_price === '' ? 0 : form.old_price) as number,
      new_price: (form.new_price === '' ? 0 : form.new_price) as number,
      change_date: form.change_date,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(standardPriceChangeFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบการเปลี่ยนราคามาตรฐานนี้?',
    entityLabel: 'การเปลี่ยนราคามาตรฐาน',
  });
}

export * from './useProductPricePage';
