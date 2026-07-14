import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { auditLogger } from '@/utils/audit/auditLogger';
import { useCtmNationality } from './queries';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';

const nationalityFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสสัญชาติ'),
  name: requiredText('กรุณากรอกชื่อสัญชาติ'),
});

const INITIAL_FORM: CtmNationalityUpsertPayload = {
  code: '',
  name: '',
  is_active: true,
};

export function useNationalityPage() {
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmNationality();

  const crud = useSetupCrud<CtmNationalityRecord, CtmNationalityUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['name', 'code'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      score: item.score,
      remark: item.remark,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(nationalityFormSchema, form),
    entityLabel: 'ข้อมูลสัญชาติ',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
    onSave: async (form, id) => {
      if (id !== null) {
        const oldData = data.find((i) => i.id === id);
        await updateItem(id, form);
        if (oldData) {
          const changes = [];
          if (oldData.code !== form.code) {
            changes.push({
              field_name: 'code',
              field_label: 'รหัสสัญชาติ',
              old_value: oldData.code,
              new_value: form.code,
            });
          }
          if (oldData.name !== form.name) {
            changes.push({
              field_name: 'name',
              field_label: 'ชื่อสัญชาติ',
              old_value: oldData.name,
              new_value: form.name,
            });
          }
          if (oldData.is_active !== form.is_active) {
            changes.push({
              field_name: 'is_active',
              field_label: 'สถานะ',
              old_value: String(oldData.is_active),
              new_value: String(form.is_active),
            });
          }
          await auditLogger.logAction(
            'UPDATE',
            'SETUP_NATIONALITY',
            form.code || String(id),
            'แก้ไขสัญชาติ',
            changes,
          );
        }
      } else {
        await createItem(form);
        await auditLogger.logAction(
          'CREATE',
          'SETUP_NATIONALITY',
          form.code || form.name,
          'สร้างสัญชาติใหม่',
          [],
        );
      }
    },
    onDelete: async (id) => {
      const itemToDelete = data.find((i) => i.id === id);
      await deleteItem(id);
      if (itemToDelete) {
        await auditLogger.logAction(
          'DELETE',
          'SETUP_NATIONALITY',
          itemToDelete.code || String(id),
          'ลบสัญชาติ',
          [],
        );
      }
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
