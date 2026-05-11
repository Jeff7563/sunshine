import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbBriefcase, TbTrash, TbPlus } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCareer } from '../hooks/useCareer';
import { careerApi } from '../services/careerApi';
import type { CareerFormData, CareerItem } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const defaultFormData: CareerFormData = {
  career_name: '',
  score: 0,
  is_active: true,
};

const CareersPage = () => {
  const { data, loading, error } = useCareer();
  const [items, setItems] = useState<CareerItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CareerFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
        filterItems({
          items,
          searchTerm,
          searchFields: ['career_name'],
        }),
    [items, searchTerm]
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CareerItem>[] = [
    {
      header: 'ชื่ออาชีพ',
      key: 'career_name',
      width: '40%',
    },
    {
      header: 'คะแนน',
      key: 'score',
      align: 'center',
      width: '20%',
      render: (item) => String(item.score ?? ''),
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '20%',
      render: (item) => (
        <div className="flex justify-center">
          <IsActive value={Boolean(item.is_active ?? true)} onChange={(v) => handleToggleActive(item.id, v)} />
        </div>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '20%',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.career_name.trim() || isNaN(Number(formData.score))) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่ออาชีพและคะแนน');
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId !== null) {
        const updated = await careerApi.update(editingId, formData);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await careerApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      );

      resetForm();
    } catch (err) {
      console.error('Error saving career:', err);
      await Alert.error('บันทึกไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลอาชีพได้');
    }
  };

  const handleEdit = (item: CareerItem) => {
    setEditingId(item.id);
    setFormData({
      career_name: item.career_name,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const payload: CareerFormData = {
      career_name: item.career_name,
      score: item.score ?? 0,
      is_active: value,
    };
    try {
      const updated = await careerApi.update(id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      await Alert.success('อัพเดตสถานะ', 'สถานะถูกอัพเดตเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error toggling active:', err);
      await Alert.error('อัพเดตสถานะไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถอัพเดตสถานะได้');
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');

    if (!result.isConfirmed) return;

    try {
      await careerApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting career:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลอาชีพได้');
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader title="อาชีพ" subtitle="จัดการข้อมูลอาชีพที่ใช้ในระบบ" icon={TbBriefcase} />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลอาชีพ' : 'เพิ่มข้อมูลอาชีพใหม่'}
          icon={TbBriefcase}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่ออาชีพ"
              placeholder="ระบุชื่ออาชีพ"
              value={formData.career_name}
              onChange={(value) => setFormData({ ...formData, career_name: String(value) })}
              required
            />
            <FormInput
              label="คะแนน"
              placeholder="ระบุคะแนน"
              value={String(formData.score)}
              onChange={(value) => setFormData({ ...formData, score: Number(value) })}
              required
            />
            <div className="flex items-center">
              <IsActive value={Boolean(formData.is_active ?? true)} onChange={(v) => setFormData({ ...formData, is_active: v })} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
            </button>
            <button
              onClick={resetForm}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการข้อมูลอาชีพ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่ออาชีพ..."
            />
            {!showForm && editingId === null && (
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
              >
                <TbPlus className="w-4 h-4" />
                เพิ่มข้อมูล
              </button>
            )}
          </>
        }
      />
    </div>
  );
};

export default CareersPage;
