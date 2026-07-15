

// Generic CRUD Hook สำหรับหน้า setup ทั้งหมดใน parameters โดยรวม logic ที่ซ้ำกันทุกหน้าไว้ในที่เดียว (ถ้ามีการเชื่อม API จริงๆ หน้านี้ก็ไม่จำเป็นต้องใช้)

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { filterItems } from '@/utils/core/filterUtils';
import { usePagination } from '@/components/pagination';

// ─── ประเภทข้อมูล ─────────────────────────────────────────────────────────────

export interface UseSetupCrudOptions<T extends object, F extends object> {
  /** ข้อมูลเริ่มต้น (ui หรือข้อมูลจาก API) */
  initialData: T[];
  /** ค่าเริ่มต้นของฟอร์ม ใช้ตอนเพิ่มใหม่และหลัง reset */
  initialForm: F;
  /** ฟิลด์ที่ใช้ค้นหาเมื่อผู้ใช้พิมพ์ใน SearchFilter */
  searchFields: (keyof T)[];
  /** แปลง item ที่มีอยู่ → ข้อมูลฟอร์ม (ใช้ตอนเข้าโหมดแก้ไข) */
  toFormData: (item: T) => F;
  /** สร้าง item เต็มรูปแบบจากข้อมูลฟอร์ม + id (ใช้ตอนสร้างและอัพเดต) */
  toItem: (form: F, id: number) => T;
  /** คืนค่า error message เมื่อฟอร์มไม่ผ่านการ validate */
  validate?: (form: F) => string | null;
  /** filter เพิ่มเติมหลังจากค้นหาด้วยข้อความ (เช่น filter ตาม status) */
  extraFilter?: (items: T[]) => T[];
  /** ข้อความยืนยันที่แสดงใน dialog ก่อนลบ */
  deleteConfirmText?: string;
  /** ชื่อที่ใช้แสดงใน toast message */
  entityLabel?: string;
  /** ชื่อฟิลด์ primary key ของ T (ค่าเริ่มต้นคือ 'id') */
  idField?: keyof T;
  /** Callback เมื่อบันทึกข้อมูล (ถ้าส่งมาจะรอให้ API เสร็จ) */
  onSave?: (form: F, id: number | null) => Promise<void> | void;
  /** Callback เมื่อลบข้อมูล (ถ้าส่งมาจะรอให้ API เสร็จ) */
  onDelete?: (id: number) => Promise<void> | void;
  /** storage key to persist to localStorage (mock DB) */
  storageKey?: string;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useSetupCrud<T extends object, F extends object>({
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
  storageKey,
}: UseSetupCrudOptions<T, F>) {
  const getId = (item: T): number => (item as Record<string, unknown>)[idField as string] as number;
  const [items, setItems] = useState<T[]>(() => {
    if (storageKey) {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as T[];
          // Merge initial data to ensure new mock items appear
          const storedIds = new Set(parsed.map(item => getId(item)));
          const missingItems = initialData.filter(item => !storedIds.has(getId(item)));
          return [...parsed, ...missingItems];
        } catch (e) {
          console.error(`Failed to parse localStorage for key: ${storageKey}`);
        }
      }
    }
    return initialData;
  });

  useEffect(() => {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, storageKey]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<F>(initialForm);

  const filteredItems = useMemo(() => {
    const searched = filterItems({ items, searchTerm, searchFields });
    return extraFilter ? extraFilter(searched) : searched;
  }, [items, searchTerm, extraFilter]);

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  // ── ฟังก์ชันจัดการ ────────────────────────────────────────────────────────────

  const handleSubmit = useCallback(async () => {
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
            prev.map((item) => (getId(item) === editingId ? toItem(formData, editingId) : item))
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
    } catch (e) {
      const message = e instanceof Error && e.message ? e.message : 'ไม่สามารถบันทึกข้อมูลได้';
      Alert.error('เกิดข้อผิดพลาด', message);
    }
  }, [validate, formData, onSave, editingId, items, entityLabel, toItem]);

  const handleEdit = useCallback((item: T) => {
    setEditingId(getId(item));
    setFormData(toFormData(item));
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  }, [toFormData]);

  const handleDelete = useCallback((id: number) => {
    Alert.confirmDelete(deleteConfirmText, 'ยืนยันการลบ').then(async (result) => {
      if (result.isConfirmed) {
        try {
          if (onDelete) {
            await onDelete(id);
          } else {
            setItems((prev) => prev.filter((item) => getId(item) !== id));
          }
          Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
        } catch (e) {
          const message = e instanceof Error && e.message ? e.message : 'ไม่สามารถลบข้อมูลได้';
          Alert.error('เกิดข้อผิดพลาด', message);
        }
      }
    });
  }, [deleteConfirmText, onDelete]);

  const resetForm = useCallback(() => {
    setFormData(initialForm);
    setEditingId(null);
  }, [initialForm]);

  /** ตั้งค่าฟิลด์เดียวในฟอร์ม — ช่วยลด inline arrow function ในแต่ละ input */
  const updateField = useCallback(<K extends keyof F>(key: K, value: F[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }, []);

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
};
