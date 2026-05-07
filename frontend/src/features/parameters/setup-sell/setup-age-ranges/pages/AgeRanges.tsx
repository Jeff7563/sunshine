import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbCalendarUser } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useAgeRange } from '../hooks/useAgeRange';
import { ageRangeApi } from '../services/ageRangeApi';
import type { AgeRangeItem, AgeRangeFormData, AgeRangeFormState } from '../types';

const defaultFormData: AgeRangeFormState = {
  age_group_code: '',
  age_from: '',
  age_to: '',
  score: '',
};

const AgeRanges = () => {
  const { data, loading, error } = useAgeRange();
  const [items, setItems] = useState<AgeRangeItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AgeRangeFormState>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['age_group_code'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const checkOverlap = (from: number, to: number, excludeId?: number): boolean => {
    return items.some((item) => {
      if (excludeId !== undefined && item.id === excludeId) return false;
      return from <= item.age_to && to >= item.age_from;
    });
  };

  const toApiPayload = (): AgeRangeFormData => ({
    age_group_code: formData.age_group_code,
    age_from: Number(formData.age_from),
    age_to: Number(formData.age_to),
    score: Number(formData.score),
  });

  const validateForm = (): boolean => {
    const from = Number(formData.age_from);
    const to = Number(formData.age_to);
    const score = Number(formData.score);

    // if (!formData.age_group_code.trim()) {
    //   Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสกลุ่มอายุ');
    //   return false;
    // }

    if (formData.age_from === '' || formData.age_to === '' || formData.score === '') {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกข้อมูลให้ครบถ้วน');
      return false;
    }

    if (from < 0 || to < 0) {
      Alert.warning('ข้อมูลไม่ถูกต้อง', 'อายุต้องไม่ติดลบ');
      return false;
    }

    if (from >= to) {
      Alert.warning('ข้อมูลไม่ถูกต้อง', 'อายุตั้งแต่ต้องน้อยกว่าถึงอายุ');
      return false;
    }

    if (score < 0) {
      Alert.warning('ข้อมูลไม่ถูกต้อง', 'คะแนนต้องไม่ติดลบ');
      return false;
    }

    if (checkOverlap(from, to, editingId ?? undefined)) {
      Alert.warning(
        'ช่วงอายุซ้อนทับ',
        'ช่วงอายุที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบอายุตั้งแต่และถึงอายุอีกครั้ง'
      );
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
      const payload = toApiPayload();
      if (editingId !== null) {
        const updated = await ageRangeApi.update(editingId, payload);
        setItems((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await ageRangeApi.create(payload);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        editingId !== null ? 'ข้อมูลช่วงอายุถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลช่วงอายุถูกบันทึกเรียบร้อยแล้ว'
      );

      resetForm();
    } catch (err) {
      console.error('Error saving age range:', err);
      await Alert.error('บันทึกไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลช่วงอายุได้');
    }
  };

  const handleEdit = (item: AgeRangeItem) => {
    setEditingId(item.id);
    setFormData({
      age_group_code: item.age_group_code,
      age_from: item.age_from,
      age_to: item.age_to,
      score: item.score,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;

    try {
      await ageRangeApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success('ลบสำเร็จ', 'ข้อมูลช่วงอายุถูกลบเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Error deleting age range:', err);
      await Alert.error('ลบไม่สำเร็จ', err instanceof Error ? err.message : 'ไม่สามารถลบข้อมูลช่วงอายุได้');
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แฟ้มช่วงอายุและคะแนน"
        subtitle="จัดการข้อมูลช่วงอายุและคะแนนสำหรับการประเมินในระบบ"
        icon={TbCalendarUser}
      />

      {!showForm && editingId === null && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            <TbPlus className="w-4 h-4" />
            เพิ่มข้อมูล
          </button>
        </div>
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลช่วงอายุ' : 'เพิ่มข้อมูลช่วงอายุใหม่'}
          icon={TbCalendarUser}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* <FormInput
              label="รหัสกลุ่มอายุ"
              placeholder="เช่น AG001"
              value={formData.age_group_code}
              onChange={(value) => setFormData({ ...formData, age_group_code: String(value) })}
              required
            /> */}
            <FormInput
              label="อายุตั้งแต่ (ปี)"
              placeholder="ระบุอายุเริ่มต้น"
              type="number"
              value={formData.age_from}
              onChange={(value) => setFormData({ ...formData, age_from: value })}
              required
            />
            <FormInput
              label="ถึงอายุ (ปี)"
              placeholder="ระบุอายุสิ้นสุด"
              type="number"
              value={formData.age_to}
              onChange={(value) => setFormData({ ...formData, age_to: value })}
              required
            />
            <FormInput
              label="คะแนน"
              placeholder="ระบุคะแนน"
              type="number"
              value={formData.score}
              onChange={(value) => setFormData({ ...formData, score: value })}
              required
            />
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

      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการช่วงอายุและคะแนน
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>

        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสกลุ่มอายุ..."
            />
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-sm text-gray-500">กำลังโหลดข้อมูล...</span>
          </div>
        )}

        {error && (
          <div className="mx-6 my-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    ลำดับ
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    รหัสกลุ่มอายุ
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    อายุตั้งแต่ (ปี)
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    ถึงอายุ (ปี)
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    คะแนน
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    จัดการ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-700">{index + 1}</td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-800">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                          {item.age_group_code}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700 text-right">
                        {item.age_from}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700 text-right">
                        {item.age_to}
                      </td>
                      <td className="px-4 py-4 text-sm text-center">
                        <span className="inline-flex items-center justify-center w-12 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
                          {item.score}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                            title="แก้ไข"
                          >
                            <TbEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            title="ลบ"
                          >
                            <TbTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AgeRanges;
