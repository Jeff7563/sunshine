import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbX } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { NamePrefix, NamePrefixFormData } from '../types';
import { NAME_PREFIX_MOCK_DATA, NAME_PREFIX_INITIAL_FORM } from '../mocks/namePrefix.mocks';

const NamePrefixSetup = () => {
  const [items, setItems] = useState<NamePrefix[]>(NAME_PREFIX_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<NamePrefixFormData>(NAME_PREFIX_INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['prefixCode', 'prefixName'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.prefixCode || !formData.prefixName) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: NamePrefix = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: NamePrefix) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    }).then((result) => {
      if (result.isConfirmed) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        Swal.fire({
          icon: 'success',
          title: 'ลบสำเร็จ',
          text: 'ข้อมูลถูกลบเรียบร้อยแล้ว',
          confirmButtonColor: '#f97316',
        });
      }
    });
  };

  const resetForm = () => {
    setFormData(NAME_PREFIX_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!showForm && !editingId && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
          >
            <FaPlus size={12} />
            เพิ่มข้อมูล
          </button>
        </div>
      )}

      {/* Form Section */}
      {(showForm || editingId !== null) && (
      <FormSection
        id="form-section"
        title={editingId ? 'แก้ไขคำนำหน้าชื่อ' : 'เพิ่มคำนำหน้าชื่อใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสคำนำหน้าชื่อ"
            placeholder="ระบุรหัสคำนำหน้าชื่อ"
            value={formData.prefixCode}
            onChange={(value) => setFormData({ ...formData, prefixCode: String(value) })}
            required
          />
          <FormInput
            label="คำนำหน้าชื่อ"
            placeholder="ระบุคำนำหน้าชื่อ"
            value={formData.prefixName}
            onChange={(value) => setFormData({ ...formData, prefixName: String(value) })}
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
          >
            {editingId ? (
              <>
                <FaFloppyDisk className="w-4 h-4" />
                อัพเดตข้อมูล
              </>
            ) : (
              <>
                <FaFloppyDisk className="w-4 h-4" />
                บันทึกข้อมูล
              </>
            )}
          </button>
          {editingId && (
            <button
              onClick={resetForm}
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          )}
        </div>
      </FormSection>
      )}

      {/* Data Table Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการคำนำหน้าชื่อ
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, คำนำหน้าชื่อ..." />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left">รหัส</th>
                <th className="px-4 py-4 text-left">คำนำหน้าชื่อ</th>
                <th className="px-4 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-400 font-medium">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-orange-50/40 transition-all">
                  <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.prefixCode}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-600">{item.prefixName}</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 transition-colors"
                        title="แก้ไข"
                      >
                        <TbEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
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
      </section>
    </div>
  );
};

export default NamePrefixSetup;