import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { filterItems } from '../../../shared/utils/filterUtils';
import { usePagination } from '../../../../../shared';
import { SWAL_COLORS } from '../../../shared/constants/swalConfig';

// ─── Types ───────────────────────────────────────────────────────────────────

interface UseSetupCrudOptions<T extends object, F extends object> {
  /** Initial dataset (mock or API data) */
  initialData: T[];
  /** Empty form state used for "add new" and after reset */
  initialForm: F;
  /** Fields to search across when the user types in SearchFilter */
  searchFields: (keyof T)[];
  /** Map an existing item → form data (used when entering edit mode) */
  toFormData: (item: T) => F;
  /** Build a full item from form data + an id (used for create and update) */
  toItem: (form: F, id: number) => T;
  /** Return a non-null error message string when the form is invalid */
  validate?: (form: F) => string | null;
  /** Optional additional filter applied after text search (e.g. status filter) */
  extraFilter?: (items: T[]) => T[];
  /** Confirmation text shown in the delete Swal dialog */
  deleteConfirmText?: string;
  /** Human-readable label used in toast messages */
  entityLabel?: string;
  /** Primary key field name on T (defaults to 'id') */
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

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSubmit = () => {
    if (validate) {
      const error = validate(formData);
      if (error) {
        Swal.fire({
          icon: 'warning',
          title: 'ข้อมูลไม่ครบถ้วน',
          text: error,
          confirmButtonColor: SWAL_COLORS.confirm,
        });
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

    Swal.fire({
      icon: 'success',
      title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text:
        editingId !== null
          ? `${entityLabel}ถูกอัพเดตเรียบร้อยแล้ว`
          : `${entityLabel}ถูกบันทึกเรียบร้อยแล้ว`,
      confirmButtonColor: SWAL_COLORS.confirm,
    });

    resetForm();
  };

  const handleEdit = (item: T) => {
    setEditingId(getId(item));
    setFormData(toFormData(item));
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: deleteConfirmText,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: SWAL_COLORS.danger,
      cancelButtonColor: SWAL_COLORS.neutral,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    }).then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => getId(item) !== id));
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ',
          text: 'ข้อมูลถูกลบเรียบร้อยแล้ว',
          confirmButtonColor: SWAL_COLORS.confirm,
        });
      }
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  /** Convenience setter for a single form field — avoids inline arrow functions on every input */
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
}
