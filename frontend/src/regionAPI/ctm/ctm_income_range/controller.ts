import { useEffect } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText, scoreField } from '@/utils/schemas';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { trackChanges, createAuditEntry } from '@/utils/audit/auditLogger';
import { useCtmIncomeRange } from './queries';
import type { CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload } from './types';

const INITIAL_FORM: CtmIncomeRangeUpsertPayload = {
  code: '',
  name: '',
  min_income: 0,
  max_income: 0,
  score: 0,
  is_active: true,
};

function checkOverlap(
  items: CtmIncomeRangeRecord[],
  from: number,
  to: number,
  excludeId?: number | null,
): boolean {
  return items.some((item) => {
    if (excludeId != null && item.id === excludeId) return false;
    return from <= (item.max_income ?? 0) && to >= (item.min_income ?? 0);
  });
}

const createIncomeRangeFormSchema = (
  items: CtmIncomeRangeRecord[],
  editingId: number | null,
) =>
  z
    .object({
      code: requiredText('กรุณากรอกรหัสและคำอธิบายกลุ่มรายได้'),
      name: requiredText('กรุณากรอกรหัสและคำอธิบายกลุ่มรายได้'),
      min_income: z.number(),
      max_income: z.number(),
      score: scoreField('กรุณากรอกคะแนน'),
      is_active: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      const from = Number(data.min_income);
      const to = Number(data.max_income);
      const score = Number(data.score);

      if (
        data.min_income === undefined ||
        data.max_income === undefined ||
        data.score === undefined
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
          path: ['min_income'],
        });
        return;
      }
      if (from < 0 || to < 0) {
        ctx.addIssue({ code: 'custom', message: 'รายได้ต้องไม่ติดลบ', path: ['min_income'] });
        return;
      }
      if (from >= to) {
        ctx.addIssue({
          code: 'custom',
          message: 'รายได้ตั้งแต่ต้องน้อยกว่าถึงรายได้',
          path: ['min_income'],
        });
        return;
      }
      if (score < 0) {
        ctx.addIssue({ code: 'custom', message: 'คะแนนต้องไม่ติดลบ', path: ['score'] });
        return;
      }
      if (checkOverlap(items, from, to, editingId)) {
        ctx.addIssue({ code: 'custom', message: 'overlap', path: ['min_income'] });
      }
    });

export function useIncomeRangePage() {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmIncomeRange();

  const performedBy = account?.acc_fname
    ? `${account.acc_fname} ${account.acc_lname || ''}`.trim()
    : account?.acc_user || 'System User';

  const crud = useSetupCrud<CtmIncomeRangeRecord, CtmIncomeRangeUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      min_income: item.min_income ?? 0,
      max_income: item.max_income ?? 0,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
    }),
    toItem: (form, id) => ({ id, ...form }),
    entityLabel: 'ข้อมูลช่วงรายได้',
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
            'min_income',
            'max_income',
          ]);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_INCOME_RANGE',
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
          module_name: 'SETUP_INCOME_RANGE',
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
            'min_income',
            'max_income',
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
      createIncomeRangeFormSchema(data, crud.editingId),
      crud.formData,
    );
    if (validationError) {
      if (validationError === 'overlap') {
        await Alert.warning(
          'ช่วงรายได้ซ้อนทับ',
          'ช่วงรายได้ที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบรายได้ตั้งแต่และถึงรายได้อีกครั้ง',
        );
      } else {
        const title =
          validationError.includes('ไม่ติดลบ') || validationError.includes('น้อยกว่า')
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
