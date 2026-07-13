import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { trackChanges, createAuditEntry } from '@/utils/audit/auditLogger';
import { useCtmCollateral } from './queries';
import type { CtmCollateralRecord, CtmCollateralUpsertPayload } from './types';

const collateralFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสหลักทรัพย์'),
  name: requiredText('กรุณากรอกคำอธิบายหลักทรัพย์'),
  score: z.union([z.string(), z.number(), z.null()]).refine(
    (v) => v !== null && v !== undefined,
    'กรุณากรอกคะแนนหลักทรัพย์',
  ),
});

const INITIAL_FORM: CtmCollateralUpsertPayload = {
  code: '',
  name: '',
  score: 0,
  is_active: true,
};

export function useCollateralPage() {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmCollateral();
  const [isSaving, setIsSaving] = useState(false);

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmCollateralRecord, CtmCollateralUpsertPayload>({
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
    entityLabel: 'ข้อมูล',
    onSave: async (form, id) => {
      setIsSaving(true);
      try {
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
                module_name: 'SETUP_COLLATERAL',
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
            module_name: 'SETUP_COLLATERAL',
            ref_no: form.code,
            performed_by: performedBy,
            changes: trackChanges(
              {} as Record<string, unknown>,
              form as unknown as Record<string, unknown>, ['code', 'name', 'score', 'is_active', 'remark']),
          });
        }
      } finally {
        setIsSaving(false);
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
    const validationError = getFirstValidationError(collateralFormSchema, crud.formData);
    if (validationError) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }
    try {
      await crud.handleSubmit();
    } catch (err) {
      await Alert.error(
        'บันทึกไม่สำเร็จ',
        err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลหลักทรัพย์ได้',
      );
    }
  };

  return { ...crud, handleSubmit, loading, error, isSaving };
}
