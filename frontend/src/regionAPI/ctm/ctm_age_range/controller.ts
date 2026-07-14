import { useEffect } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText, scoreField } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { trackChanges, createAuditEntry } from '@/utils/audit/auditLogger';
import { useCtmAgeRange } from './queries';
import type { CtmAgeRangeRecord, CtmAgeRangeUpsertPayload } from './types';

const INITIAL_FORM: CtmAgeRangeUpsertPayload = {
  code: '',
  name: '',
  min_age: 0,
  max_age: 0,
  score: 0,
  is_active: true,
};

function checkOverlap(
  items: CtmAgeRangeRecord[],
  from: number,
  to: number,
  excludeId?: number | null,
): boolean {
  return items.some((item) => {
    if (excludeId != null && item.id === excludeId) return false;
    return from <= (item.max_age ?? 0) && to >= (item.min_age ?? 0);
  });
}

const createAgeRangeFormSchema = (
  items: CtmAgeRangeRecord[],
  editingId: number | null,
) =>
  z
    .object({
      code: requiredText('กรุณากรอกรหัสและคำอธิบายกลุ่มอายุ'),
      name: requiredText('กรุณากรอกรหัสและคำอธิบายกลุ่มอายุ'),
      min_age: z.number(),
      max_age: z.number(),
      score: scoreField('กรุณากรอกคะแนน'),
      is_active: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      const from = Number(data.min_age);
      const to = Number(data.max_age);
      const score = Number(data.score);

      if (data.min_age === undefined || data.max_age === undefined || data.score === undefined) {
        ctx.addIssue({
          code: 'custom',
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
          path: ['min_age'],
        });
        return;
      }
      if (from < 0 || to < 0) {
        ctx.addIssue({ code: 'custom', message: 'อายุต้องไม่ติดลบ', path: ['min_age'] });
        return;
      }
      if (from >= to) {
        ctx.addIssue({
          code: 'custom',
          message: 'อายุตั้งแต่ต้องน้อยกว่าถึงอายุ',
          path: ['min_age'],
        });
        return;
      }
      if (score < 0) {
        ctx.addIssue({ code: 'custom', message: 'คะแนนต้องไม่ติดลบ', path: ['score'] });
        return;
      }
      if (checkOverlap(items, from, to, editingId)) {
        ctx.addIssue({ code: 'custom', message: 'overlap', path: ['min_age'] });
      }
    });

export function useAgeRangePage() {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmAgeRange();

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmAgeRangeRecord, CtmAgeRangeUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      min_age: item.min_age ?? 0,
      max_age: item.max_age ?? 0,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_income: item.min_income,
      max_income: item.max_income,
    }),
    toItem: (form, id) => ({ id, ...form }),
    entityLabel: 'ข้อมูลช่วงอายุ',
    onSave: async (form, id) => {
      const payload = { ...form, company_os_id: account?.company_os_id ?? null };
      if (id !== null) {
        await updateItem(id, payload);
        const originalItem = data.find((i) => i.id === id);
        if (originalItem) {
          const changes = trackChanges(
            originalItem as unknown as Record<string, unknown>,
            payload as unknown as Record<string, unknown>, [
            'code',
            'name',
            'score',
            'is_active',
            'remark',
            'min_age',
            'max_age',
          ]);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_AGE_RANGE',
              ref_no: payload.code,
              performed_by: performedBy,
              changes,
            });
          }
        }
      } else {
        await createItem(payload);
        createAuditEntry({
          action_type: 'CREATE',
          module_name: 'SETUP_AGE_RANGE',
          ref_no: payload.code,
          performed_by: performedBy,
          changes: trackChanges(
            {} as Record<string, unknown>,
            payload as unknown as Record<string, unknown>, [
            'code',
            'name',
            'score',
            'is_active',
            'remark',
            'min_age',
            'max_age',
          ]),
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
    const validationError = getFirstValidationError(
      createAgeRangeFormSchema(data, crud.editingId),
      crud.formData,
    );
    if (validationError) {
      if (validationError === 'overlap') {
        await Alert.warning(
          'ช่วงอายุซ้อนทับ',
          'ช่วงอายุที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบอายุตั้งแต่และถึงอายุอีกครั้ง',
        );
      } else {
        const title = validationError.includes('ไม่ติดลบ') || validationError.includes('น้อยกว่า')
          ? 'ข้อมูลไม่ถูกต้อง'
          : 'ข้อมูลไม่ครบถ้วน';
        await Alert.warning(title, validationError);
      }
      return;
    }
    await crud.handleSubmit();
  };

  return { ...crud, handleSubmit, loading, error };
}
