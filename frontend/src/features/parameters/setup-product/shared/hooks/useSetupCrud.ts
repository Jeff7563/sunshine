

// Generic CRUD Hook สำหรับหน้า setup ทั้งหมดใน parameters โดยรวม logic ที่ซ้ำกันทุกหน้าไว้ในที่เดียว (ถ้ามีการเชื่อม API จริงๆ หน้านี้ก็ไม่จำเป็นต้องใช้)

import { useState, useMemo } from 'react';
import { Alert } from '../../../../../utils/sweetalert';
import { filterItems } from '../../../shared/utils/filterUtils';
import { usePagination } from '../../../../../shared';

// ─── ประเภทข้อมูล ─────────────────────────────────────────────────────────────

interface UseSetupCrudOptions<T extends object, F extends object> {
  /** ข้อมูลเริ่มต้น (mock หรือข้อมูลจาก API) */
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
}: UseSetupCrudOptions<T, F>) {
  const getId = (item: T): number => (item as Record<string, unknown>)[idField as string] as number;
  const [items, setItems] = useState<T[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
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

  const handleSubmit = () => {
    if (validate) {
      const error = validate(formData);
      if (error) {
        Alert.warning('ข้อมูลไม่ครบถ้วน', error);
        return;
      }
    }

    if (editingId !== null) {
      setItems((prev) =>
        prev.map((item) => (getId(item) === editingId ? toItem(formData, editingId) : item))
      );
    } else {
      const newId = items.reduce((max, i) => Math.max(max, getId(i)), 0) + 1;
      setItems((prev) => [...prev, toItem(formData, newId)]);
    }

    Alert.success(
      editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      editingId !== null
        ? `${entityLabel}ถูกอัพเดตเรียบร้อยแล้ว`
        : `${entityLabel}ถูกบันทึกเรียบร้อยแล้ว`,
    );

    resetForm();
  };

  const handleEdit = (item: T) => {
    setEditingId(getId(item));
    setFormData(toFormData(item));
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(deleteConfirmText, 'ยืนยันการลบ').then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => getId(item) !== id));
        Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
      }
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  /** ตั้งค่าฟิลด์เดียวในฟอร์ม — ช่วยลด inline arrow function ในแต่ละ input */
  const updateField = <K extends keyof F>(key: K, value: F[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return {
    items,
    setItems,
    editingId,
    showForm,
    setShowForm,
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
