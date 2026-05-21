import { useState, useEffect } from 'react';
import { MaritalStatus, MaritalStatusForm } from '../types';
import { maritalStatusesApi } from '../services/maritalStatusesApi';
import { Alert } from '../../../../../utils/sweetalert';

export const useMaritalStatus = () => {
  const [dataList, setDataList] = useState<MaritalStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<MaritalStatusForm>({
    code: '',
    description: '',
    score: '',
    is_active: true,
  });
  const [isEditing, setIsEditing] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await maritalStatusesApi.getAll();
        setDataList(data);
      } catch (error) {
        Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถดึงข้อมูลได้');
        console.error('Failed to fetch marital statuses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (field: keyof MaritalStatusForm, value: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({ code: '', description: '', score: '', is_active: true });
    setIsEditing(null);
  };

  const handleSave = async () => {
    if (!formData.code || !formData.description || formData.score === '') {
      Alert.warning('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const isDuplicate = dataList.some(
      (item) =>
        item.description.trim().toLowerCase() === formData.description.trim().toLowerCase() &&
        item.id !== isEditing
    );

    if (isDuplicate) {
      Alert.error('ชื่อคำอธิบายสถานะนี้มีอยู่ในระบบแล้ว');
      return;
    }

    const confirm = await Alert.confirm('ยืนยันการบันทึกข้อมูล', 'คุณต้องการบันทึกข้อมูลนี้ใช่หรือไม่?');
    if (confirm.isConfirmed) {
      try {
        if (isEditing) {
          const updated = await maritalStatusesApi.update(isEditing, formData);
          setDataList(dataList.map(item => (item.id === isEditing ? updated : item)));
          Alert.success('แก้ไขข้อมูลสำเร็จ');
        } else {
          const created = await maritalStatusesApi.create(formData);
          setDataList([...dataList, created]);
          Alert.success('บันทึกข้อมูลสำเร็จ');
        }
        resetForm();
      } catch (error) {
        Alert.error('เกิดข้อผิดพลาด', isEditing ? 'ไม่สามารถแก้ไขข้อมูลได้' : 'ไม่สามารถบันทึกข้อมูลได้');
        console.error('Save error:', error);
      }
    }
  };

  const handleEdit = (item: MaritalStatus) => {
    setFormData({
      code: item.code,
      description: item.description,
      score: item.score,
      is_active: item.is_active,
    });
    setIsEditing(item.id);
  };

  const handleDelete = async (id: string) => {
    const result = await Alert.confirmDelete();
    if (result.isConfirmed) {
      try {
        await maritalStatusesApi.delete(id);
        setDataList(dataList.filter((item) => item.id !== id));
        Alert.success('ลบข้อมูลสำเร็จ');
      } catch (error) {
        Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
        console.error('Delete error:', error);
      }
    }
  };

  return {
    formData,
    dataList,
    isEditing,
    loading,
    handleInputChange,
    handleSave,
    handleEdit,
    handleDelete,
    resetForm,
  };
};
