import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductBrand } from '../pd_product_brand/queries';
import { usePdProductDesignStyle } from './queries';
import type { PdProductDesignStyleRecord, PdProductDesignStyleUpsertPayload } from './types';

export interface StyleItem {
  id: number;
  design_id: number;
  name: string;
  brand_id: number | null;
  brand_name?: string;
  remark?: string;
  is_active?: boolean;
}

export interface StyleFormData {
  name: string;
  brand_id: number | null;
  remark: string;
  is_active: boolean;
}

interface BrandOption {
  id: number;
  name: string;
}

const productStyleFormSchema = z.object({
  name: requiredText('กรุณากรอกชื่อแบบสินค้า'),
  brand_id: z
    .number({ error: 'กรุณาเลือกยี่ห้อ' })
    .int()
    .positive('กรุณาเลือกยี่ห้อ'),
});

const INITIAL_FORM: StyleFormData = {
  name: '',
  brand_id: null,
  remark: '',
  is_active: true,
};

const mapToStyleItem = (item: PdProductDesignStyleRecord): StyleItem => ({
  id: item.id,
  design_id: item.id,
  name: item.name,
  brand_id: item.brand_id ?? null,
  brand_name: item.brand_name ?? undefined,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: StyleFormData): PdProductDesignStyleUpsertPayload => ({
  name: form.name,
  brand_id: form.brand_id,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductStylePage() {
  const { data, loading, createDesignStyle, updateDesignStyle, deleteDesignStyle } =
    usePdProductDesignStyle();
  const { data: brandData } = usePdProductBrand();
  const items = useMemo(() => data.map(mapToStyleItem), [data]);
  const brandOptions = useMemo<BrandOption[]>(
    () => brandData.map((b) => ({ id: b.id, name: b.name })),
    [brandData],
  );

  const crud = useSetupCrud<StyleItem, StyleFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['design_id', 'name', 'brand_name', 'remark'],
    toFormData: (item) => ({
      name: item.name,
      brand_id: item.brand_id ?? null,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      design_id: id,
      name: form.name,
      brand_id: form.brand_id,
      brand_name: brandOptions.find((b) => b.id === form.brand_id)?.name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productStyleFormSchema, form),
    entityLabel: 'แบบสินค้า',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบแบบสินค้านี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateDesignStyle(id, payload);
      } else {
        await createDesignStyle(payload);
      }
    },
    onDelete: async (id) => {
      await deleteDesignStyle(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading, brandOptions };
}
