import { useEffect } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { trackChanges, createAuditEntry } from '@/utils/audit/auditLogger';
import { useCtmResidentialType } from './queries';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';

const residentialTypeFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสลักษณะที่อยู่และคำอธิบายลักษณะที่อยู่อาศัย'),
  name: requiredText('กรุณากรอกรหัสลักษณะที่อยู่และคำอธิบายลักษณะที่อยู่อาศัย'),
  score: z.union([z.string(), z.number()]).refine(
    (v) => v !== undefined && !Number.isNaN(Number(v)),
    'กรุณากรอกคะแนนลักษณะที่อยู่อาศัย',
  ),
});

const INITIAL_FORM: CtmResidentialTypeUpsertPayload = {
  code: '',
  name: '',
  score: 0,
  is_active: true,
};

export function useResidentialTypePage() {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmResidentialType();

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name', 'score'],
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
    entityLabel: 'ข้อมูลลักษณะที่อยู่อาศัย',
    onSave: async (form, id) => {
      const payload = { ...form, company_os_id: account?.company_os_id ?? null };
      if (id !== null) {
        await updateItem(id, payload);
        const originalItem = data.find((i) => i.id === id);
        if (originalItem) {
          const changes = trackChanges(
            originalItem as unknown as Record<string, unknown>,
            form as unknown as Record<string, unknown>, [
            'code',
            'name',
            'score',
            'is_active',
            'remark',
          ]);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_RESIDENTIAL',
              ref_no: form.code,
              performed_by: performedBy,
              changes,
            });
          }
        }
      } else {
        await createItem(payload);
        createAuditEntry({
          action_type: 'CREATE',
          module_name: 'SETUP_RESIDENTIAL',
          ref_no: form.code,
          performed_by: performedBy,
          changes: trackChanges(
            {} as Record<string, unknown>,
            form as unknown as Record<string, unknown>, ['code', 'name', 'score', 'is_active', 'remark']),
        });
      }
    },
    onDelete: async (id) => {
      await deleteItem(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleSubmit = async () => {
    const validationError = getFirstValidationError(residentialTypeFormSchema, crud.formData);
    if (validationError) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }
    await crud.handleSubmit();
  };

  return { ...crud, handleSubmit, loading, error };
}
