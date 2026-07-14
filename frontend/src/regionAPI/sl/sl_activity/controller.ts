import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText, SCORE_DB_MAX } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { auditLogger, trackChanges } from '@/utils/audit/auditLogger';
import { useSlActivity } from './queries';
import type { SlActivityRecord, SlActivityUpsertPayload } from './types';

export interface ActivityFormData {
  code: string;
  name: string;
  score: number | string;
  remark: string;
  is_active: boolean;
}

const activityFormSchema = z
  .object({
    code: requiredText('กรุณากรอกรหัสกิจกรรม ชื่อกิจกรรม และคะแนนของกิจกรรม'),
    name: requiredText('กรุณากรอกรหัสกิจกรรม ชื่อกิจกรรม และคะแนนของกิจกรรม'),
    score: z.union([z.string(), z.number()]),
    remark: z.string(),
    is_active: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.score === '') {
      ctx.addIssue({
        code: 'custom',
        message: 'กรุณากรอกรหัสกิจกรรม ชื่อกิจกรรม และคะแนนของกิจกรรม',
        path: ['score'],
      });
      return;
    }
    const scoreVal = Number(data.score);
    if (Number.isNaN(scoreVal) || scoreVal < 0 || scoreVal > SCORE_DB_MAX) {
      ctx.addIssue({
        code: 'custom',
        message: `คะแนนต้องเป็นตัวเลขระหว่าง 0 ถึง ${SCORE_DB_MAX.toLocaleString('en-US')}`,
        path: ['score'],
      });
    }
  });

const INITIAL_FORM: ActivityFormData = {
  code: '',
  name: '',
  score: '',
  remark: '',
  is_active: true,
};

function toPayload(form: ActivityFormData, companyOsId: number | null): SlActivityUpsertPayload {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    score: Number(form.score),
    remark: form.remark.trim() || undefined,
    is_active: form.is_active,
    company_os_id: companyOsId ?? undefined,
  };
}

export function useActivityPage() {
  const { account } = useAuth();
  const { data, loading, error, createData, updateData, deleteData } = useSlActivity();
  const [isSaving, setIsSaving] = useState(false);

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<SlActivityRecord, ActivityFormData>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name', 'remark'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      score: item.score,
      remark: item.remark || '',
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({
      id,
      code: form.code,
      name: form.name,
      score: Number(form.score),
      remark: form.remark,
      is_active: form.is_active,
    }),
    onSave: async (form, id) => {
      setIsSaving(true);
      try {
        const payload = toPayload(form, account?.company_os_id ?? null);
        if (id !== null) {
          await updateData(id, payload);
          const oldData = data.find((i) => i.id === id);
          if (oldData) {
            const changes = [];
            if (oldData.code !== payload.code)
              changes.push({
                field_name: 'code',
                field_label: 'รหัสกิจกรรม',
                old_value: oldData.code,
                new_value: payload.code,
              });
            if (oldData.name !== payload.name)
              changes.push({
                field_name: 'name',
                field_label: 'ชื่อกิจกรรม',
                old_value: oldData.name,
                new_value: payload.name,
              });
            if (oldData.score !== payload.score)
              changes.push({
                field_name: 'score',
                field_label: 'คะแนน',
                old_value: String(oldData.score),
                new_value: String(payload.score),
              });
            if (oldData.remark !== payload.remark)
              changes.push({
                field_name: 'remark',
                field_label: 'หมายเหตุ',
                old_value: oldData.remark || '',
                new_value: payload.remark || '',
              });
            if (oldData.is_active !== payload.is_active)
              changes.push({
                field_name: 'is_active',
                field_label: 'สถานะ',
                old_value: String(oldData.is_active),
                new_value: String(payload.is_active),
              });
            await auditLogger.logAction(
              'UPDATE',
              'SETUP_ACTIVITY',
              payload.code,
              'แก้ไขข้อมูลกิจกรรม',
              changes,
              performedBy,
            );
          }
        } else {
          await createData(payload);
          await auditLogger.logAction(
            'CREATE',
            'SETUP_ACTIVITY',
            payload.code,
            'สร้างข้อมูลกิจกรรมใหม่',
            trackChanges(
              {} as Record<string, unknown>,
              payload as unknown as Record<string, unknown>,
              ['code', 'name', 'score', 'remark', 'is_active'],
            ),
            performedBy,
          );
        }
      } finally {
        setIsSaving(false);
      }
    },
    onDelete: async (id) => {
      const itemToDelete = data.find((i) => i.id === id);
      await deleteData(id);
      if (itemToDelete) {
        await auditLogger.logAction(
          'DELETE',
          'SETUP_ACTIVITY',
          itemToDelete.code,
          'ลบข้อมูลกิจกรรม',
          [],
          performedBy,
        );
      }
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleSubmit = async () => {
    const validationError = getFirstValidationError(activityFormSchema, crud.formData);
    if (validationError) {
      const title = validationError.includes('ตัวเลข')
        ? 'ข้อมูลไม่ถูกต้อง'
        : 'ข้อมูลไม่ครบถ้วน';
      await Alert.warning(title, validationError);
      return;
    }
    try {
      await crud.handleSubmit();
    } catch (err) {
      await Alert.error(
        'บันทึกไม่สำเร็จ',
        err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลกิจกรรมได้',
      );
    }
  };

  return {
    ...crud,
    handleSubmit,
    loading,
    error,
    isSaving,
    filteredItems: crud.filteredItems,
  };
}
