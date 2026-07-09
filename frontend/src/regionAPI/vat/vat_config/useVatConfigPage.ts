import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError } from '@/utils/schemas';
import { useVatConfig } from './hook';
import type { VatConfigRecord, VatConfigUpsertUpsertPayload } from './types';

const vatConfigFormSchema = z.object({
  rate: z.number().min(0, 'กรุณาระบุอัตราภาษีมูลค่าเพิ่ม'),
});

const INITIAL_FORM: VatConfigUpsertUpsertPayload = {
  rate: 0,
  is_active: true,
};

export const useVatConfigPage = createSetupEntityPageHook<
  VatConfigRecord,
  VatConfigUpsertUpsertPayload
>({
  useEntityHook: () => {
    const {
      data,
      loading,
      error,
      createVatConfig,
      updateVatConfig,
      deleteVatConfig,
    } = useVatConfig();

    return {
      data,
      loading,
      error,
      createItem: createVatConfig,
      updateItem: updateVatConfig,
      deleteItem: deleteVatConfig,
    };
  },
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['id', 'rate'],
  toFormData: (item) => ({
    rate: item.rate,
    is_active: item.is_active,
  }),
  toItem: (form, id) => ({
    id,
    rate: form.rate,
    is_active: form.is_active ?? true,
  }),
  validate: (form) => getFirstValidationError(vatConfigFormSchema, form),
  entityLabel: 'ข้อมูล',
});
