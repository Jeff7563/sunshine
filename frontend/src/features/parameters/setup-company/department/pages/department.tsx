import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbX, TbBuildingSkyscraper, TbTrash, TbPlus } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useDepartment } from '../hooks';
import { departmentApi } from '../services/departmentApi';
import type { DepartmentResult } from '../hooks';
import IsActive from '../../../shared/components/IsActive';
import type { DepartmentFormData } from '../types';
import { DEPT_INITIAL_FORM, ORG_TYPE_OPTIONS } from '../types';

const DepartmentPage = () => {
  const { data, loading, error } = useDepartment();
  const [items, setItems] = useState<DepartmentResult[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<DepartmentFormData>(DEPT_INITIAL_FORM);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['dept_name', 'org_type', 'remark'],
      }),
    [items, searchTerm]
  );

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

  const validateForm = () => {
    if (!formData.dept_name.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อแผนก',
        confirmButtonColor: '#f97316',
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingId !== null) {
        const updated = await departmentApi.update(editingId, formData);
        setItems((prev) => prev.map((item) => (item.dept_id === editingId ? updated : item)));
      } else {
        const created = await departmentApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      Swal.fire({
        icon: 'success',
        title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
        text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
        confirmButtonColor: '#f97316',
      });
      resetForm();
    } catch {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง',
        confirmButtonColor: '#f97316',
      });
    }
  };

  const handleEdit = (item: DepartmentResult) => {
    setEditingId(item.dept_id);
    setFormData({
      dept_name: item.dept_name,
      org_type: item.org_type,
      remark: item.remark,
      is_active: item.is_active,
    });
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
    }).then(async (result) => {
      if (result.isConfirmed) {
        await departmentApi.delete(id);
        setItems((prev) => prev.filter((item) => item.dept_id !== id));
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
    setFormData(DEPT_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {!showForm && editingId === null && (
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

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? 'แก้ไขข้อมูลแผนก' : 'เพิ่มข้อมูลแผนกใหม่'}
          icon={TbBuildingSkyscraper}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อแผนก"
              placeholder="ระบุชื่อแผนก"
              value={formData.dept_name}
              onChange={(value) => setFormData({ ...formData, dept_name: String(value) })}
              required
            />

            {/* org_type select */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 leading-tight">
                ประเภทองค์กร
              </label>
              <select
                value={formData.org_type}
                onChange={(e) => setFormData({ ...formData, org_type: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                {ORG_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุหมายเหตุ (ถ้ามี)"
              value={formData.remark}
              onChange={(value) => setFormData({ ...formData, remark: String(value) })}
            />

            {/* is_active toggle */}
            <div>
              <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
            >
              {editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
            </button>
            <button
              onClick={resetForm}
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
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
              รายการแผนก
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาชื่อแผนก, ประเภทองค์กร..." />
          </div>
        </div>
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-sm text-gray-500">กำลังโหลดข้อมูล...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
                <tr>
                  <th className="px-4 py-4 text-left">รหัสแผนก</th>
                  <th className="px-4 py-4 text-left">ชื่อแผนก</th>
                  <th className="px-4 py-4 text-left">ประเภทองค์กร</th>
                  <th className="px-4 py-4 text-left">หมายเหตุ</th>
                  <th className="px-4 py-4 text-center">สถานะ</th>
                  <th className="px-4 py-4 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                      {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.dept_id} className="hover:bg-orange-50/40 transition-all">
                      <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.dept_id}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.dept_name}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.org_type}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.remark || '-'}</td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.is_active
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                              : 'bg-gray-100 text-gray-500 border border-gray-200'
                          }`}
                        >
                          {item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(item)}
                            className="p-2 rounded-lg text-orange-500 hover:bg-orange-50 transition-colors"
                            title="แก้ไข"
                          >
                            <TbEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.dept_id)}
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
        )}
      </section>
    </div>
  );
};

export default DepartmentPage;
