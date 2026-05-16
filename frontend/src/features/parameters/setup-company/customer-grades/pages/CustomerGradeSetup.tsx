import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbX } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { MOCK_CUSTOMER_GRADES, INITIAL_CUSTOMER_GRADE_FORM } from '@/mocks';
import type { CustomerGrade, CustomerGradeFormData } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';

const CustomerGradeSetup = () => {
  const [items, setItems] = useState<CustomerGrade[]>(MOCK_CUSTOMER_GRADES as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerGradeFormData>(INITIAL_CUSTOMER_GRADE_FORM as any);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['grade', 'details', 'remarks'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.grade || !formData.details) {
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
      const newItem: CustomerGrade = { id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1, ...formData };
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

  const handleEdit = (item: CustomerGrade) => {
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
    setFormData(INITIAL_CUSTOMER_GRADE_FORM as any);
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
          title={editingId ? 'แก้ไขเกรดลูกค้า' : 'เพิ่มเกรดลูกค้าใหม่'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="เกรด"
              placeholder="ระบุเกรดลูกค้า"
              value={formData.grade}
              onChange={(value) => setFormData({ ...formData, grade: String(value) })}
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="รายละเอียด"
                placeholder="ระบุรายละเอียดเกรด"
                value={formData.details}
                onChange={(value) => setFormData({ ...formData, details: String(value) })}
                required
              />
            </div>
            <div className="lg:col-span-3 space-y-1.5">
              <label className="block text-sm font-medium text-gray-700">ควรปล่อยสินเชื่อ</label>
              <div className="flex items-center gap-8">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="shouldGrantCredit"
                    value="true"
                    checked={formData.shouldGrantCredit}
                    onChange={() => setFormData({ ...formData, shouldGrantCredit: true })}
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">ใช่</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="shouldGrantCredit"
                    value="false"
                    checked={!formData.shouldGrantCredit}
                    onChange={() => setFormData({ ...formData, shouldGrantCredit: false })}
                    className="w-4 h-4 text-orangeUKH focus:ring-orangeUKH"
                  />
                  <span className="text-sm text-gray-700">ไม่</span>
                </label>
              </div>
            </div>
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
                placeholder="ระบุหมายเหตุ (ถ้ามี)"
                value={formData.remarks}
                onChange={(value) => setFormData({ ...formData, remarks: String(value) })}
              />
            </div>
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

      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-900 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-orange-500 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.4)]" />
              <h3 className="text-base font-semibold text-white tracking-wide flex items-center gap-2">
                <FaListUl className="text-orange-400 w-4 h-4" />
                รายการเกรดลูกค้า
              </h3>
            </div>
            <span className="px-2.5 py-0.5 bg-gray-800 border border-gray-700 text-orange-400 text-[10px] font-bold rounded-full uppercase tracking-wider">
              {filteredItems.length} รายการ
            </span>
          </div>
          <div className="w-full md:w-80 relative">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาเกรด, รายละเอียด..."
            />
          </div>
        </div>


        {/* <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end"> */}

        {/* </div> */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left">เกรด</th>
                <th className="px-4 py-4 text-left">รายละเอียด</th>
                <th className="px-4 py-4 text-left">ปล่อยสินเชื่อ</th>
                <th className="px-4 py-4 text-left">หมายเหตุ</th>
                <th className="px-4 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-medium">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/40 transition-all">
                    <td className="px-4 py-4 text-sm font-bold text-gray-800">{item.grade}</td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-600">{item.details}</td>
                    <td className="px-4 py-4 text-sm">
                      {item.shouldGrantCredit ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-emerald-50 text-emerald-600 border-emerald-200">
                          ✓ ใช่
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-gray-100 text-gray-500 border-gray-200">
                          ✕ ไม่
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{item.remarks || '-'}</td>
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

export default CustomerGradeSetup;