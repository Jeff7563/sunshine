import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../../setup-product/shared/components/FormInput';
import FormSection from '../../../setup-product/shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { CustomerGrade, CustomerGradeFormData } from '../type';

const initialData: CustomerGrade[] = [
  { id: 1, grade: 'A', details: 'ลูกค้าระดับดีเยี่ยม', shouldGrantCredit: true, remarks: 'ให้เครดิตสูงสุด' },
  { id: 2, grade: 'B', details: 'ลูกค้าระดับดี', shouldGrantCredit: true, remarks: 'ให้เครดิตปานกลาง' },
  { id: 3, grade: 'C', details: 'ลูกค้าระดับปกติ', shouldGrantCredit: true, remarks: 'ให้เครดิตต่ำ' },
  { id: 4, grade: 'D', details: 'ลูกค้ามีความเสี่ยง', shouldGrantCredit: false, remarks: 'ไม่ให้เครดิต' },
  { id: 5, grade: 'F', details: 'ลูกค้าแย่มาก', shouldGrantCredit: false, remarks: 'ติดบัญชีดำ' },
];

const defaultFormData: CustomerGradeFormData = {
  grade: '',
  details: '',
  shouldGrantCredit: true,
  remarks: '',
};

const CustomerGradeSetup = () => {
  const [items, setItems] = useState<CustomerGrade[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CustomerGradeFormData>(defaultFormData);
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
      const newItem: CustomerGrade = { id: Date.now(), ...formData };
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
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!showForm && !editingId && (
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

        <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId ? (
              <>
                <TbEdit className="w-4 h-4" />
                บันทึกการแก้ไข
              </>
            ) : (
              <>
                บันทึกข้อมูล
              </>
            )}
          </button>
          {editingId && (
            <button
              onClick={resetForm}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          )}
        </div>
      </FormSection>
      )}

      {/* Data Table Section */}
      <FormSection
        title="รายการเกรดลูกค้า"
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาเกรด, รายละเอียด, หมายเหตุ..."
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  เกรด
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  รายละเอียด
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ปล่อยสินเชื่อ
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  หมายเหตุ
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-4 text-sm font-bold text-gray-900">{item.grade}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.details}</td>
                  <td className="px-4 py-4 text-sm">
                    {item.shouldGrantCredit ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ใช่
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ไม่
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">{item.remarks || '-'}</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg text-primary-600 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                        title="แก้ไข"
                      >
                        <TbEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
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
      </FormSection>
    </div>
  );
};

export default CustomerGradeSetup;