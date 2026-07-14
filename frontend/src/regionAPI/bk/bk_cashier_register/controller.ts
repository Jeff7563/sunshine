import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useBkCashierRegister } from './queries';
import type { BkCashierRegisterItem, BkCashierRegisterFormData } from './types';

const cashierRegisterFormSchema = z.object({
  branch_id: requiredText('กรุณากรอกข้อมูลที่จำเป็น'),
  register_id: requiredText('กรุณากรอกข้อมูลที่จำเป็น'),
  register_name: requiredText('กรุณากรอกข้อมูลที่จำเป็น'),
});

const INITIAL_FORM: BkCashierRegisterFormData = {
  branch_id: '',
  branch_name: '',
  register_id: '',
  register_name: '',
  details: '',
  is_active: true,
};

function useBkCashierRegisterCrud() {
  const { data, loading, create, update, delete: remove } = useBkCashierRegister();

  return {
    data,
    loading,
    createItem: create,
    updateItem: update,
    deleteItem: remove,
  };
}

export const useCashierRegisterPage = createSetupEntityPageHook<
  BkCashierRegisterItem,
  BkCashierRegisterFormData
>({
  useEntityHook: useBkCashierRegisterCrud,
  initialForm: INITIAL_FORM,
  idField: 'cashier_register_id',
  searchFields: ['register_id', 'register_name', 'branch_name'],
  toFormData: (item) => ({
    branch_id: String(item.branch_id),
    branch_name: item.branch_name,
    register_id: item.register_id,
    register_name: item.register_name,
    details: item.details ?? '',
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({
    id,
    cashier_register_id: id,
    ...form,
    branch_id: String(form.branch_id),
  }),
  validate: (form) => getFirstValidationError(cashierRegisterFormSchema, form),
  entityLabel: 'แคชเชียร์',
  deleteConfirmText: 'คุณต้องการลบข้อมูลนี้ใช่หรือไม่',
});
