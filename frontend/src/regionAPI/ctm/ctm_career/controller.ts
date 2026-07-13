import { useEffect } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { trackChanges, createAuditEntry } from '@/utils/audit/auditLogger';
import { useCtmCareer } from './queries';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';

const careerFormSchema = z.object({
  occupation_group_id: z
    .number()
    .nullable()
    .refine((v) => v != null && v !== 0, 'กรุณาเลือกกลุ่มอาชีพ กรอกรหัสอาชีพ ชื่ออาชีพ และคะแนน'),
  code: requiredText('กรุณาเลือกกลุ่มอาชีพ กรอกรหัสอาชีพ ชื่ออาชีพ และคะแนน'),
  name: requiredText('กรุณาเลือกกลุ่มอาชีพ กรอกรหัสอาชีพ ชื่ออาชีพ และคะแนน'),
  score: z.union([z.string(), z.number()]).refine(
    (v) => !Number.isNaN(Number(v)),
    'กรุณาเลือกกลุ่มอาชีพ กรอกรหัสอาชีพ ชื่ออาชีพ และคะแนน',
  ),
});

const INITIAL_FORM: CtmCareerUpsertPayload = {
  code: '',
  name: '',
  score: 0,
  is_active: true,
  occupation_group_id: null,
};

export function useCareerPage() {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem } = useCtmCareer();

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmCareerRecord, CtmCareerUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['name', 'code'],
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
      occupation_group_id: item.occupation_group_id ?? null,
    }),
    toItem: (form, id) => ({ id, ...form }),
    entityLabel: 'ข้อมูล',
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
            'occupation_group_id',
          ]);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_CAREER',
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
          module_name: 'SETUP_CAREER',
          ref_no: form.code,
          performed_by: performedBy,
          changes: trackChanges(
            {} as Record<string, unknown>,
            form as unknown as Record<string, unknown>, [
            'code',
            'name',
            'score',
            'is_active',
            'remark',
            'occupation_group_id',
          ]),
        });
      }
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleSubmit = async () => {
    const validationError = getFirstValidationError(careerFormSchema, crud.formData);
    if (validationError) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }
    try {
      await crud.handleSubmit();
    } catch (err) {
      await Alert.error(
        'บันทึกไม่สำเร็จ',
        err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลอาชีพได้',
      );
    }
  };

  return { ...crud, handleSubmit, loading, error };
}
