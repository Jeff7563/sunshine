import { useEffect, useState, useCallback } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { Alert } from '@/utils/alerts/sweetalert';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductStatus } from './queries';
import { toApiPayload, toStatusItem } from './mapper';
import type { StatusFormData, StatusItem } from './uiTypes';

const productStatusFormSchema = z.object({
  status_name: requiredText('กรุณากรอกชื่อสถานะ'),
});

const INITIAL_FORM: StatusFormData = {
  status_name: '',
  is_active: true,
};

export function useProductStatusPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('รถ');
  const { data: statusRows, createStatus, updateStatus, deleteStatus } = usePdProductStatus();

  const crud = useSetupCrud<StatusItem, StatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    idField: 'status_id',
    searchFields: ['status_id', 'status_name'],
    toFormData: (item) => ({
      status_name: item.status_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      status_id: id,
      status_name: form.status_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productStatusFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสถานะนี้?',
    entityLabel: 'สถานะสินค้า',
  });

  useEffect(() => {
    crud.setItems(statusRows.map(toStatusItem));
  }, [statusRows, crud.setItems]);

  const handleSubmit = useCallback(async () => {
    const validationError = getFirstValidationError(productStatusFormSchema, crud.formData);
    if (validationError) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }

    try {
      if (crud.editingId !== null) {
        await updateStatus(crud.editingId, toApiPayload(crud.formData));
        Alert.success('อัพเดตสำเร็จ', 'สถานะสินค้าถูกอัพเดตเรียบร้อยแล้ว');
      } else {
        await createStatus(toApiPayload(crud.formData));
        Alert.success('บันทึกสำเร็จ', 'สถานะสินค้าถูกบันทึกเรียบร้อยแล้ว');
      }
      crud.resetForm();
    } catch {
      Alert.error(
        'เกิดข้อผิดพลาด',
        crud.editingId !== null
          ? 'ไม่สามารถอัพเดตสถานะสินค้าได้'
          : 'ไม่สามารถบันทึกสถานะสินค้าได้',
      );
    }
  }, [crud.editingId, crud.formData, crud.resetForm, createStatus, updateStatus]);

  const handleDelete = useCallback(
    (id: number) => {
      Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบสถานะสินค้านี้?', 'ยืนยันการลบ').then(async (result) => {
        if (result.isConfirmed) {
          try {
            await deleteStatus(id);
            Alert.success('ลบสำเร็จ', 'สถานะสินค้าถูกลบเรียบร้อยแล้ว');
          } catch {
            Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบสถานะสินค้าได้');
          }
        }
      });
    },
    [deleteStatus],
  );

  return {
    ...crud,
    selectedCategory,
    setSelectedCategory,
    handleSubmit,
    handleDelete,
  };
}
