import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../setup-product/shared/components/FormInput';
import FormSection from '../../setup-product/shared/components/FormSection';
import SearchFilter from '../../shared/components/SearchFilter';
import { filterItems } from '../../shared/utils/filterUtils';
import { useSetupWarehouse } from '../hooks/useSetupWarehouse';
import { useSetupBranch } from '../../setup-branch/hooks/useSetupBranch';
import type { WarehouseFormData } from '../types';

const emptyForm: WarehouseFormData = {
  warehouse_code: '', warehouse_name: '', branch_id: 0, location: '', is_active: true,
};

const WarehouseSetup = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useSetupWarehouse();
  const { items: branches, loading: branchesLoading } = useSetupBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseFormData>({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['warehouse_code', 'warehouse_name'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = async () => {
    if (!formData.warehouse_code || !formData.warehouse_name) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกข้อมูลที่จำเป็นทั้งหมด',
        confirmButtonColor: '#f97316',
      });
      return;
    }
    setSubmitting(true);
    try {
      const success = editingId
        ? await updateItem(editingId, formData)
        : await addItem(formData);
      if (success) {
        Swal.fire({
          icon: 'success',
          title: editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
          text: editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
          confirmButtonColor: '#f97316',
        });
        resetForm();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;
    const success = await deleteItem(id);
    if (success) {
      Swal.fire({
        icon: 'success',
        title: 'ลบสำเร็จ',
        text: 'ข้อมูลถูกลบเรียบร้อยแล้ว',
        confirmButtonColor: '#f97316',
      });
    }
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      warehouse_code: item.warehouse_code, warehouse_name: item.warehouse_name,
      branch_id: item.branch_id, location: item.location, is_active: item.is_active,
    });
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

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
        title={editingId ? 'แก้ไขข้อมูลคลังสินค้า' : 'เพิ่มคลังสินค้าใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสคลัง"
            placeholder="เช่น WH-001"
            value={formData.warehouse_code}
            onChange={(value) => setFormData({ ...formData, warehouse_code: String(value) })}
            required
          />
          <FormInput
            label="ชื่อคลัง"
            placeholder="ชื่อคลังสินค้า"
            value={formData.warehouse_name}
            onChange={(value) => setFormData({ ...formData, warehouse_name: String(value) })}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 leading-tight">
              สาขา <span className="text-red-500 ml-0.5">*</span>
            </label>
            <select
              value={formData.branch_id}
              onChange={(e) => setFormData({ ...formData, branch_id: Number(e.target.value) })}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white cursor-pointer"
            >
              <option value={0}>-- เลือกสาขา --</option>
              {branchesLoading ? (
                <option disabled>กำลังโหลด...</option>
              ) : (
                branches.filter(b => b.is_active).map((b) => (
                  <option key={b.id} value={b.id}>{b.branch_name}</option>
                ))
              )}
            </select>
          </div>
          <FormInput
            label="ตำแหน่ง/ที่ตั้ง"
            placeholder="ที่ตั้งคลัง"
            value={formData.location}
            onChange={(value) => setFormData({ ...formData, location: String(value) })}
          />
          <div className="space-y-1.5 flex items-end pb-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-orangeUKH focus:ring-orangeUKH cursor-pointer"
              />
              <span className="text-sm text-gray-700">เปิดใช้งาน</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              'กำลังบันทึก...'
            ) : editingId ? (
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
        title="รายการคลังสินค้า"
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสคลัง, ชื่อคลัง..."
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  รหัส
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ชื่อคลัง
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  สาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ที่ตั้ง
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  สถานะ
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.warehouse_code}</td>
                  <td className="px-4 py-4 text-sm text-gray-700">{item.warehouse_name}</td>
                  <td className="px-4 py-4 text-sm text-gray-600">{item.branch_name || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600">{item.location || '-'}</td>
                  <td className="px-4 py-4 text-sm">
                    {item.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        เปิดใช้งาน
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ปิดใช้งาน
                      </span>
                    )}
                  </td>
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

export default WarehouseSetup;
