import { useEffect, useMemo, useState } from 'react';
import { TbX, TbBriefcase } from 'react-icons/tb';
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { DashboardMainTable } from '@/components';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCtmCareer } from '@/regionAPI/ctm/ctm_career/hook';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from '@/regionAPI/ctm/ctm_career/types';
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

const defaultFormData: CtmCareerUpsertPayload = {
  code: '',
  name: '',
  score: 0,
  is_active: true,
};

const CareersPage = () => {
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmCareer();
  const [items, setItems] = useState<CtmCareerRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CtmCareerUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
        filterItems({
          items,
          searchTerm,
          searchFields: ['name'],
        }),
    [items, searchTerm]
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CtmCareerRecord>[] = [
    {
      header: 'ชื่ออาชีพ',
      key: 'name',
      width: '40%',
    },
    {
      header: 'คะแนน',
      key: 'score',
      align: 'center',
      width: '20%',
      render: (item) => (
        <span className="inline-flex items-center justify-center w-12 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
          {item.score ?? ''}
        </span>
      ),
    },
        {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
        {
      header: "จัดการ",
      align: "center",
      width: '20%',
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.name.trim() || isNaN(Number(formData.score))) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่ออาชีพและคะแนน');
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId !== null) {
        await updateItem(editingId, formData);
      } else {
        await createItem(formData);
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

  const handleEdit = (item: CtmCareerRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
      min_income: item.min_income,
      max_income: item.max_income,
    });
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');

    if (!result.isConfirmed) return;

    try {
      await deleteItem(id);
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting career:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลอาชีพได้');
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader title="อาชีพ" subtitle="จัดการข้อมูลอาชีพที่ใช้ในระบบ" icon={TbBriefcase} />

      <FormSection
        id="form-section"
        title={editingId !== null ? 'แก้ไขข้อมูลอาชีพ' : 'เพิ่มข้อมูลอาชีพใหม่'}
        icon={TbBriefcase}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="ชื่ออาชีพ"
            placeholder="ระบุชื่ออาชีพ"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: String(value), code: String(value) })}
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
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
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
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มอาชีพใหม่" />
            )}
          </>
        }
      />
    </div>
  );
};

export default CareersPage;
