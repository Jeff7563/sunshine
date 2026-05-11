import type { PriceItem, PriceFormData } from '../types';

export const PRICE_MOCK_DATA: PriceItem[] = [
  { id: 1, price_config_id: 1, cond_name: 'ยานยนต์ใหม่', brand_id: 1, model_id: 1, design_id: 1, color_id: 1, size_id: 3, cost_exclude_vat: 45000, sale_include_vat: 65000, remark: 'ยอดนิยม', isActive: true, is_active: true },
  { id: 2, price_config_id: 2, cond_name: 'ยานยนต์ใหม่', brand_id: 2, model_id: 2, design_id: 2, color_id: 2, size_id: 4, cost_exclude_vat: 50000, sale_include_vat: 75000, remark: '', isActive: true, is_active: true },
  { id: 3, price_config_id: 3, cond_name: 'ยานยนต์ใหม่', brand_id: 3, model_id: 3, design_id: 1, color_id: 7, size_id: 5, cost_exclude_vat: 120000, sale_include_vat: 150000, remark: '', isActive: true, is_active: true },
  { id: 4, price_config_id: 4, cond_name: 'สภาพดี', brand_id: 4, model_id: 4, design_id: 1, color_id: 4, size_id: 3, cost_exclude_vat: 40000, sale_include_vat: 55000, remark: 'รุ่นเก่า', isActive: false, is_active: false },
  { id: 5, price_config_id: 5, cond_name: 'ยานยนต์ใหม่', brand_id: 1, model_id: 5, design_id: 2, color_id: 3, size_id: 4, cost_exclude_vat: 55000, sale_include_vat: 80000, remark: '', isActive: true, is_active: true },
];

export const PRICE_INITIAL_FORM: PriceFormData = {
  cond_name: '',
  brand_id: '' as unknown as number,
  model_id: '' as unknown as number,
  design_id: '' as unknown as number,
  color_id: '' as unknown as number,
  size_id: '' as unknown as number,
  cost_exclude_vat: '' as unknown as number,
  sale_include_vat: '' as unknown as number,
  remark: '',
  is_active: true,
};
