// UI hook สำหรับหน้า setup แบบ form + table + search + pagination
// อยู่ใน features/ — ไม่ใช่ regionAPI (ไม่เรียก API โดยตรง ใช้ onSave/onDelete หรือ mock items)

import { useMemo, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { filterItems } from '@/utils/core/filterUtils';
import { usePagination } from '@/components/pagination';

export interface UseSetupTableFormOptions<T extends object, F extends object> {
  initialData: T[];
  initialForm: F;
  searchFields: (keyof T)[];
  toFormData: (item: T) => F;
  toItem: (form: F, id: number) => T;
  validate?: (form: F) => string | null;
  extraFilter?: (items: T[]) => T[];
  deleteConfirmText?: string;
  entityLabel?: string;
  idField?: keyof T;
  onSave?: (form: F, id: number | null) => Promise<void> | void;
  onDelete?: (id: number) => Promise<void> | void;
}

export function useSetupTableForm<T extends object, F extends object>({
  initialData,
  initialForm,
  searchFields,
  toFormData,
  toItem,
  validate,
  extraFilter,
  deleteConfirmText = 'คุณแน่ใจหรือไม่ที่จะลบรายการนี้?',
  entityLabel = 'ข้อมูล',
  idField = 'id' as keyof T,
  onSave,
  onDelete,
}: UseSetupTableFormOptions<T, F>) {
  const getId = (item: T): number => (item as Record<string, unknown>)[idField as string] as number;

  const [items, setItems] = useState<T[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<F>(initialForm);

  const filteredItems = useMemo(() => {
    const searched = filterItems({ items, searchTerm, searchFields });
    return extraFilter ? extraFilter(searched) : searched;
  }, [items, searchTerm, searchFields, extraFilter]);

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const handleSubmit = async () => {
    if (validate) {
      const error = validate(formData);
      if (error) {
        Alert.warning('ข้อมูลไม่ครบถ้วน', error);
        return;
      }
    }

    try {
      if (onSave) {
        await onSave(formData, editingId);
      } else {
        if (editingId !== null) {
          setItems((prev) =>
            prev.map((item) => (getId(item) === editingId ? toItem(formData, editingId) : item)),
          );
        } else {
          const newId = items.reduce((max, i) => Math.max(max, getId(i)), 0) + 1;
          setItems((prev) => [...prev, toItem(formData, newId)]);
        }
      }

      Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null
          ? `${entityLabel}ถูกอัพเดตเรียบร้อยแล้ว`
          : `${entityLabel}ถูกบันทึกเรียบร้อยแล้ว`,
      );

      resetForm();
    } catch {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleEdit = (item: T) => {
    setEditingId(getId(item));
    setFormData(toFormData(item));
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(deleteConfirmText, 'ยืนยันการลบ').then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (onDelete) {
            await onDelete(id);
          } else {
            setItems((prev) => prev.filter((item) => getId(item) !== id));
          }
          Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
        } catch {
          Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
        }
      }
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const updateField = <K extends keyof F>(key: K, value: F[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return {
    items,
    setItems,
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    updateField,
    filteredItems,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  };
}
