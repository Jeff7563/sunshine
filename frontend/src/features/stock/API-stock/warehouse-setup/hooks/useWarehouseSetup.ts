import { useState, useCallback, useMemo } from 'react';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import type { StWarehouseUpsertPayload } from '@/regionAPI/st/st_warehouses/types';
import { Alert } from '@/utils/sweetalert';

export const useWarehouseSetup = () => {
  const {
    data: warehouses,
    loading,
    error,
    refetch,
    createData,
    updateData,
    deleteData,
  } = useStWarehouses();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // ข้อมูลเริ่มต้นสำหรับ Form
  const initialForm: StWarehouseUpsertPayload = {
    warehouse_code: '',
    warehouse_name: '',
    warehouse_type: 'MAIN',
    main_warehouse_id: 0,
    branch_code: '',
    location_text: '',
    is_active: true,
  };

  const [formData, setFormData] = useState<StWarehouseUpsertPayload>(initialForm);

  const updateField = <K extends keyof StWarehouseUpsertPayload>(
    key: K,
    value: StWarehouseUpsertPayload[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      warehouse_type: item.warehouse_type,
      main_warehouse_id: item.main_warehouse_id,
      branch_code: item.branch_code,
      location_text: item.location_text,
      is_active: item.is_active,
    });
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async () => {
    if (!formData.warehouse_code || !formData.warehouse_name) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสและชื่อคลังสินค้า');
      return;
    }

    try {
      if (editingId !== null) {
        await updateData(editingId, formData);
        Alert.success('อัปเดตสำเร็จ', 'แก้ไขข้อมูลคลังสินค้าเรียบร้อยแล้ว');
      } else {
        await createData(formData);
        Alert.success('บันทึกสำเร็จ', 'เพิ่มคลังสินค้าใหม่เรียบร้อยแล้ว');
      }
      resetForm();
    } catch (err) {
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบคลังสินค้านี้?');
    if (result.isConfirmed) {
      try {
        await deleteData(id);
        Alert.success('ลบสำเร็จ', 'ลบข้อมูลคลังสินค้าเรียบร้อยแล้ว');
      } catch (err) {
        Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
      }
    }
  };

  // Filter ข้อมูลตาม Search Term
  const filteredWarehouses = useMemo(() => {
    if (!searchTerm) return warehouses;
    const term = searchTerm.toLowerCase();
    return warehouses.filter(
      (w) =>
        w.warehouse_code.toLowerCase().includes(term) ||
        w.warehouse_name.toLowerCase().includes(term)
    );
  }, [warehouses, searchTerm]);

  return {
    warehouses: filteredWarehouses,
    loading,
    error,
    formData,
    editingId,
    searchTerm,
    setSearchTerm,
    isFormOpen,
    setIsFormOpen,
    updateField,
    handleEdit,
    handleSubmit,
    handleDelete,
    resetForm,
    refetch,
  };
};
