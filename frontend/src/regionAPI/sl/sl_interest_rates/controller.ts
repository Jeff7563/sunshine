import { useCallback, useMemo, useState } from 'react';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import { usePagination } from '@/components/pagination';
import { filterItems } from '@/utils/core/filterUtils';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { SlInterestRateRecord } from '@/regionAPI/sl/sl_interest_rates/types';
import type { SlPenaltyRateRecord } from '@/regionAPI/sl/sl_penalty_rates/types';
import { useSlInterestRates } from './queries';
import { useSlPenaltyRates } from '@/regionAPI/sl/sl_penalty_rates/queries';
import {
  DATE_START_LABEL,
  INITIAL_RATE_FORM,
  RATE_VALUE_LABELS,
  type RateFormData,
  type RateType,
} from './constants';
import {
  buildSingleRateConfirmPreview,
  getTabEditingTitle,
  recordToRateForm,
  toRatePayload,
} from './utils/rateFormUtils';

type RateRecord = SlInterestRateRecord | SlPenaltyRateRecord;

/** interest กับ penalty ใช้ชื่อคีย์คนละตัว — ดึงตัวที่มีจริงในเรคอร์ดนั้น */
export const getRateId = (item: RateRecord): number =>
  'interest_rate_id' in item ? item.interest_rate_id : item.penalty_rate_id;

type RateEntityHook = () => {
  data: RateRecord[];
  loading: boolean;
  error: string | null;
  createRate: (payload: ReturnType<typeof toRatePayload>) => Promise<unknown>;
  updateRate: (id: number, payload: ReturnType<typeof toRatePayload>) => Promise<unknown>;
  deleteRate: (id: number) => Promise<unknown>;
};

const rateFormSchema = z.object({
  rate_value: z.union([
    z.number().positive('กรุณากรอกค่าอัตราให้ถูกต้อง'),
    z.literal('').refine(() => false, { message: 'กรุณากรอกค่าอัตรา' }),
  ]),
  effective_start_date: requiredText(`${DATE_START_LABEL}จำเป็นต้องกรอก`),
});

function createRateTabPageHook(rateType: RateType, useRatesHook: RateEntityHook) {
  return function useRateTabPage(isSaving: boolean, onSavingChange: (saving: boolean) => void) {
    const { data, loading, error, createRate, updateRate, deleteRate } = useRatesHook();
    const formSectionId = `form-section-${rateType}`;

    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState<RateFormData>(INITIAL_RATE_FORM);

    const filteredItems = useMemo(
      () =>
        filterItems({
          items: data,
          searchTerm,
          searchFields: ['rate_value'],
        }),
      [data, searchTerm],
    );

    const pagination = usePagination({
      items: filteredItems,
      pageSize: 10,
      resetDeps: [searchTerm],
    });

    const resetForm = useCallback(() => {
      setFormData(INITIAL_RATE_FORM);
      setEditingId(null);
    }, []);

    const updateField = useCallback(
      (field: keyof RateFormData, value: string | number | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
      },
      [],
    );

    const validateForm = useCallback((): string | null => {
      const message = getFirstValidationError(rateFormSchema, formData);
      if (message) {
        if (message.includes(DATE_START_LABEL) || message.includes('วันที่')) {
          return message;
        }
        return `ค่า${RATE_VALUE_LABELS[rateType]}จำเป็นต้องกรอก`;
      }
      return null;
    }, [formData, rateType]);

    const handleBeforeSubmit = useCallback(async () => {
      const validationMessage = validateForm();
      if (validationMessage) {
        await Alert.error('กรุณากรอกข้อมูล', validationMessage);
        return false;
      }
      return buildSingleRateConfirmPreview(rateType, formData);
    }, [formData, rateType, validateForm]);

    const handleSubmit = useCallback(async () => {
      onSavingChange(true);
      try {
        const payload = toRatePayload(formData);
        if (editingId !== null) {
          await updateRate(editingId, payload);
          await Alert.success('อัพเดตสำเร็จ', 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว');
        } else {
          await createRate(payload);
          await Alert.success('บันทึกสำเร็จ', 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว');
        }
        resetForm();
      } catch (err) {
        await Alert.error(
          'บันทึกไม่สำเร็จ',
          err instanceof Error ? err.message : 'เกิดข้อผิดพลาด',
        );
      } finally {
        onSavingChange(false);
      }
    }, [createRate, editingId, formData, onSavingChange, resetForm, updateRate]);

    const handleEdit = useCallback(
      (item: RateRecord) => {
        setEditingId(getRateId(item));
        setFormData(recordToRateForm(item));
        document.getElementById(formSectionId)?.scrollIntoView({ behavior: 'smooth' });
      },
      [formSectionId],
    );

    const handleDelete = useCallback(
      async (id: number) => {
        const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?');
        if (!result.isConfirmed) return;

        try {
          await deleteRate(id);
          if (editingId === id) resetForm();
          await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
        } catch (err) {
          await Alert.error(
            'ลบไม่สำเร็จ',
            err instanceof Error ? err.message : 'เกิดข้อผิดพลาด',
          );
        }
      },
      [deleteRate, editingId, resetForm],
    );

    return {
      rateType,
      formSectionId,
      editingId,
      searchTerm,
      setSearchTerm,
      formData,
      updateField,
      pagination,
      filteredItems,
      loading,
      error,
      isSaving,
      handleSubmit,
      handleBeforeSubmit,
      handleEdit,
      handleDelete,
      resetForm,
      getTabEditingTitle: () => getTabEditingTitle(rateType, editingId),
    };
  };
}

export const useInterestRatePage = createRateTabPageHook('interest', useSlInterestRates);
export const usePenaltyRatePage = createRateTabPageHook('penalty', useSlPenaltyRates);
