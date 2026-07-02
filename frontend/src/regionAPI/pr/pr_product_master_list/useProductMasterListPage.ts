import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { ProductMasterItem, ProductMasterFormData } from './types';

const categoryLookupData: { category_id: number; category_name: string }[] = [];
const brandLookupData: { brand_id: number; brand_name: string }[] = [];

const productMasterFormSchema = z.object({
  product_name_th: requiredText('กรุณากรอกข้อมูลที่จำเป็น (ชื่อสินค้า, หน่วยนับ, ประเภทสินค้า, ยี่ห้อ)'),
  unit_th: requiredText('กรุณากรอกข้อมูลที่จำเป็น (ชื่อสินค้า, หน่วยนับ, ประเภทสินค้า, ยี่ห้อ)'),
  category_id: z.number().min(1, 'กรุณากรอกข้อมูลที่จำเป็น (ชื่อสินค้า, หน่วยนับ, ประเภทสินค้า, ยี่ห้อ)'),
  brand_id: z.number().min(1, 'กรุณากรอกข้อมูลที่จำเป็น (ชื่อสินค้า, หน่วยนับ, ประเภทสินค้า, ยี่ห้อ)'),
});

export const PRODUCT_MASTER_INITIAL_FORM: ProductMasterFormData = {
  category_id: 0,
  product_id: 0,
  product_name_th: '',
  product_name_en: '',
  product_group: '',
  brand_id: 0,
  unit_th: '',
  compatible_models: '',
  substitute_id: '',
  standard_cost: '',
  price_level_1: '',
  price_level_2: '',
  price_level_3: '',
  min_stock: '',
  max_stock: '',
  is_consumable: 0,
  is_net_price: 0,
  is_discontinued: 0,
  is_active: true,
};

type UseProductMasterListPageOptions = {
  initialEditingId?: number | null;
  initialFormData?: ProductMasterFormData | null;
};

export function useProductMasterListPage(options: UseProductMasterListPageOptions = {}) {
  const { initialEditingId = null, initialFormData = null } = options;

  const crud = useSetupCrud<ProductMasterItem, ProductMasterFormData>({
    initialData: [],
    initialForm: PRODUCT_MASTER_INITIAL_FORM,
    idField: 'product_id',
    searchFields: [
      'product_id',
      'product_name_th',
      'product_name_en',
      'product_group',
      'brand_id',
      'category_id',
      'substitute_id',
    ],
    toFormData: (item) => ({
      category_id: item.category_id,
      product_id: item.product_id,
      product_name_th: item.product_name_th,
      product_name_en: item.product_name_en ?? '',
      product_group: item.product_group ?? '',
      brand_id: item.brand_id,
      unit_th: item.unit_th,
      compatible_models: item.compatible_models ?? '',
      substitute_id: item.substitute_id ?? '',
      standard_cost: item.standard_cost ?? '',
      price_level_1: item.price_level_1 ?? '',
      price_level_2: item.price_level_2 ?? '',
      price_level_3: item.price_level_3 ?? '',
      min_stock: item.min_stock ?? '',
      max_stock: item.max_stock ?? '',
      is_consumable: item.is_consumable,
      is_net_price: item.is_net_price,
      is_discontinued: item.is_discontinued,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      product_id: id,
      product_name_th: form.product_name_th,
      product_name_en: form.product_name_en,
      category_id: form.category_id,
      category_name: categoryLookupData.find((c) => c.category_id === form.category_id)?.category_name,
      product_group: form.product_group,
      brand_id: form.brand_id,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)?.brand_name,
      unit_th: form.unit_th,
      compatible_models: form.compatible_models,
      substitute_id: form.substitute_id,
      standard_cost: form.standard_cost ? Number(form.standard_cost) : undefined,
      price_level_1: form.price_level_1 ? Number(form.price_level_1) : undefined,
      price_level_2: form.price_level_2 ? Number(form.price_level_2) : undefined,
      price_level_3: form.price_level_3 ? Number(form.price_level_3) : undefined,
      min_stock: form.min_stock ? Number(form.min_stock) : undefined,
      max_stock: form.max_stock ? Number(form.max_stock) : undefined,
      is_consumable: form.is_consumable,
      is_net_price: form.is_net_price,
      is_discontinued: form.is_discontinued,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productMasterFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลสินค้าหลักนี้?',
    entityLabel: 'ข้อมูลสินค้าหลัก',
  });

  useEffect(() => {
    if (initialFormData) {
      crud.setFormData(initialFormData);
    }
  }, [initialFormData, crud.setFormData]);

  return { ...crud, initialEditingId };
}
