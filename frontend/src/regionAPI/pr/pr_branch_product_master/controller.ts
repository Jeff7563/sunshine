import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { BranchProductItem, BranchProductFormData } from './types';

const productLookupData: { product_id: number; product_name_en?: string }[] = [];

const branchProductFormSchema = z.object({
  branch_id: z.number().min(1, 'กรุณากรอกข้อมูลที่จำเป็น (รหัสสาขา, รหัสสินค้า, ประเภทสินค้า, ชื่อสินค้า)'),
  product_id: z.number().min(1, 'กรุณากรอกข้อมูลที่จำเป็น (รหัสสาขา, รหัสสินค้า, ประเภทสินค้า, ชื่อสินค้า)'),
  category_id: z.number().min(1, 'กรุณากรอกข้อมูลที่จำเป็น (รหัสสาขา, รหัสสินค้า, ประเภทสินค้า, ชื่อสินค้า)'),
  product_name_th: requiredText('กรุณากรอกข้อมูลที่จำเป็น (รหัสสาขา, รหัสสินค้า, ประเภทสินค้า, ชื่อสินค้า)'),
});

export const BRANCH_PRODUCT_INITIAL_FORM: BranchProductFormData = {
  category_id: 0,
  branch_id: 0,
  product_id: 0,
  product_name_th: '',
  product_group: '',
  warehouse_name: '',
  storages: ['', '', ''],
  is_active: true,
};

export function useBranchProductMasterPage() {
  return useSetupCrud<BranchProductItem, BranchProductFormData>({
    initialData: [],
    initialForm: BRANCH_PRODUCT_INITIAL_FORM,
    idField: 'id',
    searchFields: ['branch_id', 'product_id', 'product_name_th', 'product_group', 'warehouse_name'],
    toFormData: (item) => ({
      category_id: item.category_id,
      branch_id: item.branch_id,
      product_id: item.product_id,
      product_name_th: item.product_name_th,
      product_group: item.product_group ?? '',
      warehouse_name: item.warehouse_name ?? '',
      storages: item.storages ?? ['', '', ''],
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      branch_id: form.branch_id,
      product_id: form.product_id,
      category_id: form.category_id,
      product_name_th: form.product_name_th,
      product_name_en: productLookupData.find((p) => p.product_id === form.product_id)?.product_name_en,
      product_group: form.product_group,
      warehouse_name: form.warehouse_name,
      storages: form.storages,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(branchProductFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลแฟ้มสินค้าเฉพาะสาขานี้?',
    entityLabel: 'แฟ้มสินค้าเฉพาะสาขาที่ระบุ',
  });
}
