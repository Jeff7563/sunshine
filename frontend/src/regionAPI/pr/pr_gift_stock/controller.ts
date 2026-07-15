import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePrGiftStock } from './queries';
import type { GiftStockFormData, GiftStockItem } from './types';

const giftStockFormSchema = z.object({
  freebie_code: requiredText('กรุณากรอกรหัสของแถม'),
  freebie_name: requiredText('กรุณากรอกชื่อของแถม'),
});

const INITIAL_FORM: GiftStockFormData = {
  freebie_code: '',
  freebie_name: '',
  quantity: '',
  payment_type: 'down',
  unit_id: null,
  unit_name: null,
  is_active: true,
};

export function useGiftStockPage() {
  const { data, loading, error, createItem, updateItem, deleteItem } = usePrGiftStock();

  const crud = useSetupCrud<GiftStockItem, GiftStockFormData>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'freebie_id',
    searchFields: ['freebie_id', 'freebie_code', 'freebie_name', 'payment_type'],
    toFormData: (item) => ({
      freebie_code: item.freebie_code,
      freebie_name: item.freebie_name,
      quantity: item.quantity ?? 0,
      payment_type: item.payment_type ?? 'down',
      unit_id: item.unit_id,
      unit_name: item.unit_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      freebie_id: id,
      freebie_code: form.freebie_code,
      freebie_name: form.freebie_name,
      quantity: form.quantity === '' ? 0 : form.quantity,
      payment_type: form.payment_type,
      unit_id: form.unit_id,
      unit_name: form.unit_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(giftStockFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบของแถมนี้?',
    entityLabel: 'ของแถม',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateItem(id, form);
      } else {
        await createItem(form);
      }
    },
    onDelete: async (id) => {
      await deleteItem(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
