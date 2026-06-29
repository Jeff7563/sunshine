import { useCallback, useEffect, useState } from 'react';
import { stWarehouseTypesAPI } from './api';
import type { StWarehouseTypeRecord, StWarehouseTypeUpsertPayload } from './types';

export const useStWarehouseTypes = () => {
  const [data, setData] = useState<StWarehouseTypeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stWarehouseTypesAPI.list();
      setData(result);
    } catch (err) {
      console.error('Error fetching warehouse types:', err);
      setError('ไม่สามารถดึงข้อมูลประเภทคลังได้');
    } finally {
      setLoading(false);
    }
  };

  const createData = async (payload: StWarehouseTypeUpsertPayload) => {
    setError(null);
    await stWarehouseTypesAPI.create(payload);
    await fetchData();
  };

  const updateData = async (id: number, payload: StWarehouseTypeUpsertPayload) => {
    setError(null);
    await stWarehouseTypesAPI.update(id, payload);
    await fetchData();
  };

  const deleteData = async (id: number) => {
    setError(null);
    await stWarehouseTypesAPI.delete(id);
    await fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    createData,
    updateData,
    deleteData,
  };
};

interface QuickAddTypeForm {
  type_code: string;
  type_name: string;
}

const EMPTY_QUICK_ADD_FORM: QuickAddTypeForm = { type_code: '', type_name: '' };

/**
 * Hook สำหรับ quick-add ประเภทคลังจากหน้าอื่น (เช่น หน้า WarehouseSetup)
 * คุม state ของ modal + ฟอร์ม + การบันทึก ไว้ที่ regionAPI
 *
 * @param onCreated callback ที่ได้รับ type_code หลังสร้างสำเร็จ (เช่น ไว้เลือกค่าใน dropdown)
 */
export const useQuickAddWarehouseType = (onCreated?: (typeCode: string) => void) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<QuickAddTypeForm>(EMPTY_QUICK_ADD_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openModal = useCallback(() => {
    setForm(EMPTY_QUICK_ADD_FORM);
    setError(null);
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    if (saving) return;
    setOpen(false);
  }, [saving]);

  const updateForm = useCallback((key: keyof QuickAddTypeForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  }, []);

  const submit = useCallback(async (): Promise<boolean> => {
    const type_code = form.type_code.trim();
    const type_name = form.type_name.trim();
    if (!type_code || !type_name) {
      setError('กรุณาระบุรหัสและชื่อประเภทคลัง');
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      await stWarehouseTypesAPI.create({ type_code, type_name, is_active: true });
      onCreated?.(type_code);
      setOpen(false);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเพิ่มประเภทคลังได้');
      return false;
    } finally {
      setSaving(false);
    }
  }, [form, onCreated]);

  return { open, form, saving, error, openModal, closeModal, updateForm, submit };
};
