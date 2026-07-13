import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useExpenseEntry } from './queries';
import type { SlExpenseEntryRecord, SlExpenseEntryFormData } from './types';
import type { ExpenseEntryFormState } from './uiTypes';

const expenseEntryFormSchema = z
  .object({
    expense_code: requiredText('กรุณากรอกรหัสค่าใช้จ่าย'),
    percent_from: z.union([z.string(), z.number()]),
    percent_to: z.union([z.string(), z.number()]),
    score: z.union([z.string(), z.number()]),
    is_active: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.percent_from === '' || data.percent_to === '' || data.score === '') {
      ctx.addIssue({
        code: 'custom',
        message: 'กรุณากรอกข้อมูลให้ครบถ้วน',
        path: ['percent_from'],
      });
      return;
    }
    const from = Number(data.percent_from);
    const to = Number(data.percent_to);
    const score = Number(data.score);
    if (from < 0 || to < 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'เปอร์เซ็นต์ต้องไม่ติดลบ',
        path: ['percent_from'],
      });
      return;
    }
    if (from >= to) {
      ctx.addIssue({
        code: 'custom',
        message: 'เปอร์เซ็นต์เริ่มต้นต้องน้อยกว่าเปอร์เซ็นต์สิ้นสุด',
        path: ['percent_from'],
      });
      return;
    }
    if (score < 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'คะแนนต้องไม่ติดลบ',
        path: ['score'],
      });
    }
  });

const INITIAL_FORM: ExpenseEntryFormState = {
  expense_code: '',
  percent_from: '',
  percent_to: '',
  score: '',
  is_active: true,
};

const toApiPayload = (form: ExpenseEntryFormState): SlExpenseEntryFormData => ({
  expense_code: form.expense_code,
  percent_from: Number(form.percent_from),
  percent_to: Number(form.percent_to),
  score: Number(form.score),
  is_active: form.is_active,
});

function useExpenseEntryCrud() {
  const { data, loading, createItem, updateItem, deleteItem } = useExpenseEntry();

  return {
    data,
    loading,
    createItem: (form: ExpenseEntryFormState) => createItem(toApiPayload(form)),
    updateItem: (id: number, form: ExpenseEntryFormState) => updateItem(id, toApiPayload(form)),
    deleteItem,
  };
}

export const useExpenseEntryPage = createSetupEntityPageHook<
  SlExpenseEntryRecord,
  ExpenseEntryFormState
>({
  useEntityHook: useExpenseEntryCrud,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['expense_code'],
  toFormData: (item) => ({
    expense_code: item.expense_code,
    percent_from: item.percent_from,
    percent_to: item.percent_to,
    score: item.score,
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...toApiPayload(form) }),
  validate: (form) => getFirstValidationError(expenseEntryFormSchema, form),
  entityLabel: 'สัดส่วนค่าใช้จ่ายต่อรายได้',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
