import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText, scoreField } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { auditLogger, trackChanges } from '@/utils/audit/auditLogger';
import { useCtmMaritalStatus } from './queries';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';

const maritalStatusFormSchema = z.object({
  name: requiredText('กรุณากรอกคำอธิบายสถานะ'),
  score: scoreField('กรุณากรอกคะแนน'),
});

const INITIAL_FORM: CtmMaritalStatusUpsertPayload = {
  code: '',
  name: '',
  score: 0,
  is_active: true,
};

export function useMaritalStatusPage() {
  const { account } = useAuth();
  const { data, loading, createItem, updateItem } = useCtmMaritalStatus();

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
      min_income: item.min_income,
      max_income: item.max_income,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(maritalStatusFormSchema, form),
    entityLabel: 'สถานภาพสมรส',
    onSave: async (form, id) => {
      const payload = { ...form, company_os_id: account?.company_os_id ?? null };
      if (id !== null) {
        await updateItem(id, payload);
        const oldData = data.find((i) => i.id === id);
        if (oldData) {
          const changes = [];
          if (oldData.code !== form.code)
            changes.push({
              field_name: 'code',
              field_label: 'รหัสสถานภาพ',
              old_value: oldData.code,
              new_value: form.code,
            });
          if (oldData.name !== form.name)
            changes.push({
              field_name: 'name',
              field_label: 'คำอธิบายสถานะ',
              old_value: oldData.name,
              new_value: form.name,
            });
          if (oldData.score !== form.score)
            changes.push({
              field_name: 'score',
              field_label: 'คะแนน',
              old_value: String(oldData.score),
              new_value: String(form.score),
            });
          if (oldData.is_active !== form.is_active)
            changes.push({
              field_name: 'is_active',
              field_label: 'สถานะ',
              old_value: String(oldData.is_active),
              new_value: String(form.is_active),
            });
          await auditLogger.logAction(
            'UPDATE',
            'SETUP_MARITAL_STATUS',
            form.code || String(id),
            'แก้ไขสถานภาพสมรส',
            changes,
            performedBy,
          );
        }
      } else {
        await createItem(payload);
        await auditLogger.logAction(
          'CREATE',
          'SETUP_MARITAL_STATUS',
          form.code || form.name,
          'สร้างสถานภาพสมรสใหม่',
          trackChanges(
            {} as Record<string, unknown>,
            form as unknown as Record<string, unknown>,
            ['code', 'name', 'score', 'remark', 'is_active'],
          ),
          performedBy,
        );
      }
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const updateFieldWithNameSync = (
    field: keyof CtmMaritalStatusUpsertPayload,
    value: unknown,
  ) => {
    crud.setFormData((prev) => {
      const next = { ...prev, [field]: value } as CtmMaritalStatusUpsertPayload;
      if (field === 'name') next.code = String(value);
      return next;
    });
  };

  return { ...crud, loading, updateFieldWithNameSync };
}
