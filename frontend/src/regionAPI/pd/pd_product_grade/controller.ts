import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductGrade } from './queries';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';

export interface GradeFormData {
  grade_name: string;
  grade_description: string;
  is_active: boolean;
}

export interface GradeItem {
  id: number;
  grade_id: number;
  grade_name: string;
  grade_description?: string;
  is_active?: boolean;
}

const productGradeFormSchema = z.object({
  grade_name: requiredText('กรุณาระบุชื่อเกรด'),
});

const INITIAL_FORM: GradeFormData = {
  grade_name: '',
  grade_description: '',
  is_active: true,
};

const mapToGradeItem = (item: PdProductGradeRecord): GradeItem => ({
  id: item.id,
  grade_id: item.id,
  grade_name: item.name,
  grade_description: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: GradeFormData): PdProductGradeUpsertPayload => ({
  name: form.grade_name,
  remark: form.grade_description || undefined,
  is_active: form.is_active,
});

export function useProductGradePage() {
  const { data, loading, error, createGrade, updateGrade, deleteGrade } = usePdProductGrade();
  const items = useMemo(() => data.map(mapToGradeItem), [data]);

  const crud = useSetupCrud<GradeItem, GradeFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['grade_id', 'grade_name', 'grade_description'],
    toFormData: (item) => ({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      id,
      grade_id: id,
      grade_name: form.grade_name,
      grade_description: form.grade_description,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productGradeFormSchema, form),
    entityLabel: 'เกรดสินค้า',
    deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateGrade(id, payload);
      } else {
        await createGrade(payload);
      }
    },
    onDelete: async (id) => {
      await deleteGrade(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading, error };
}
