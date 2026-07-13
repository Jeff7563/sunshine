import { customerGroupSchema } from './schemas';
import { useEffect, useMemo } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { validateForm, } from '@/utils/schemas';
import { useCtmGroup } from './queries';
import type { CtmGroupUpsertPayload } from './types';
import type { CustomerGroupFormState, CustomerGroupItem } from './uiTypes';

const INITIAL_FORM: CustomerGroupFormState = {
  group_code: '',
  group_name: '',
  discount: '',
  is_active: true,
};

function toCustomerGroupItem(record: {
  id: number;
  code: string;
  name: string;
  discount?: number;
  is_active?: boolean;
}): CustomerGroupItem {
  return {
    id: record.id,
    group_code: record.code,
    group_name: record.name,
    discount: record.discount ?? 0,
    is_active: record.is_active,
  };
}

function toApiPayload(form: CustomerGroupFormState): CtmGroupUpsertPayload {
  const discountParsed =
    typeof form.discount === 'string'
      ? form.discount.trim() === ''
        ? 0
        : Number(form.discount)
      : form.discount;

  return {
    code: form.group_code,
    name: form.group_name,
    ...(typeof discountParsed === 'number' && Number.isFinite(discountParsed)
      ? { discount: discountParsed }
      : {}),
    is_active: form.is_active ?? true,
  };
}

export function useCustomerGroupPage() {
  const { data, loading, error, createGroup, updateGroup, deleteGroup } = useCtmGroup();
  const items = useMemo(() => data.map(toCustomerGroupItem), [data]);

  const crud = useSetupCrud<CustomerGroupItem, CustomerGroupFormState>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['group_code', 'group_name'],
    toFormData: (item) => ({
      group_code: item.group_code,
      group_name: item.group_name,
      discount: item.discount === 0 ? '' : item.discount,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      group_code: form.group_code,
      group_name: form.group_name,
      discount:
        typeof form.discount === 'string'
          ? form.discount.trim() === ''
            ? 0
            : Number(form.discount)
          : form.discount,
      is_active: form.is_active,
    }),
    entityLabel: 'ข้อมูล',
    onSave: async (form, id) => {
      const payload = toApiPayload(form);
      if (id !== null) {
        await updateGroup(id, payload);
      } else {
        await createGroup(payload);
      }
    },
    onDelete: async (id) => {
      await deleteGroup(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  const handleSubmit = async () => {
    const discountParsed =
      typeof crud.formData.discount === 'string'
        ? crud.formData.discount.trim() === ''
          ? 0
          : Number(crud.formData.discount)
        : crud.formData.discount;

    const errors = validateForm(customerGroupSchema, {
      ...crud.formData,
      discount: discountParsed,
    });
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find((err) => typeof err === 'string');
      await Alert.warning(
        'ข้อมูลไม่ครบถ้วน',
        (firstError as string) || 'กรุณาตรวจสอบข้อมูลที่กรอก',
      );
      return;
    }
    await crud.handleSubmit();
  };

  return { ...crud, handleSubmit, loading, error };
}
