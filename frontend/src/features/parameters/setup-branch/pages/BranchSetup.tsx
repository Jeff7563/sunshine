import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../shared/components/FormInput';
import FormSection from '../../shared/components/FormSection';
import SearchFilter from '../../shared/components/SearchFilter';
import { filterItems } from '../../shared/utils/filterUtils';
import { useSetupBranch } from '../hooks/useSetupBranch';
import type { BranchFormData } from '../types';
import IsActive from '../../shared/components/IsActive';
const emptyForm: BranchFormData = {
  branch_code: '',
  branch_name: '',
  address: '',
  org_type: '',
  company_name: '',
  branch_order: '',
  branch_code_short: '',
  province: '',
  phone_number: '',
  email: '',
  is_active: true,
};

const BranchSetup = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useSetupBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BranchFormData>({ ...emptyForm });
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['branch_code', 'branch_name'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = async () => {
    if (!formData.branch_code || !formData.branch_name) {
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
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      address: item.address,
      org_type: item.org_type ?? '',
      company_name: item.company_name ?? '',
      branch_order: item.branch_order ?? '',
      branch_code_short: item.branch_code_short ?? '',
      province: item.province ?? '',
      phone_number: item.phone_number ?? '',
      email: item.email ?? '',
      is_active: item.is_active,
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
        title={editingId ? 'แก้ไขข้อมูลสาขา' : 'เพิ่มสาขาใหม่'}
        className="transition-all"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* <FormInput
            label="รหัสสาขา (branch_id)"
            placeholder={editingId ? String(editingId) : 'ระบบสร้างอัตโนมัติ'}
            value={editingId ?? ''}
            onChange={() => undefined}
            disabled
          /> */}
          <FormInput
            label="ชื่อสาขา"
            placeholder="ชื่อสาขา"
            value={formData.branch_name}
            onChange={(value) => setFormData({ ...formData, branch_name: String(value) })}
            required
          />
          <div className="lg:row-span-2">
            <FormInput
              label="ที่อยู่สาขา"
              placeholder="ที่อยู่สาขา"
              type="textarea"
              rows={5}
              value={formData.address}
              onChange={(value) => setFormData({ ...formData, address: String(value) })}
            />
          </div>
          <FormInput
            label="ประเภทองค์กร"
            placeholder="เช่น สำนักงานใหญ่ หรือ สาขา"
            value={formData.org_type}
            onChange={(value) => setFormData({ ...formData, org_type: String(value) })}
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ชื่อบริษัท"
            value={formData.company_name}
            onChange={(value) => setFormData({ ...formData, company_name: String(value) })}
          />
          <FormInput
            label="ลำดับการแสดงผลของสาขา"
            placeholder="เช่น 1"
            value={formData.branch_order}
            onChange={(value) => setFormData({ ...formData, branch_order: value === '' ? '' : Number(value) })}
            type="number"
          />
          <FormInput
            label="รหัสย่อสาขา"
            placeholder="เช่น BR-001"
            value={formData.branch_code}
            onChange={(value) => setFormData({ ...formData, branch_code: String(value) })}
            required
          />
          <FormInput
            label="รหัสเรียกภายใน"
            placeholder="รหัสเรียกภายใน"
            value={formData.branch_code_short}
            onChange={(value) => setFormData({ ...formData, branch_code_short: String(value) })}
          />
          <FormInput
            label="จังหวัด"
            placeholder="จังหวัด"
            value={formData.province}
            onChange={(value) => setFormData({ ...formData, province: String(value) })}
          />
          <FormInput
            label="เบอร์โทร"
            placeholder="เบอร์โทร"
            value={formData.phone_number}
            onChange={(value) => setFormData({ ...formData, phone_number: String(value) })}
            type="tel"
          />
          <FormInput
            label="E-mail สาขา"
            placeholder="name@company.com"
            value={formData.email}
            onChange={(value) => setFormData({ ...formData, email: String(value) })}
            type="email"
          />
          <div>
            <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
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
        title="รายการสาขา"
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสสาขา, ชื่อสาขา..."
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  รหัสสาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  ชื่อสาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  ที่อยู่สาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  ประเภทองค์กร
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  ชื่อบริษัท
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  ลำดับ
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  รหัสย่อสาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  จังหวัด
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  เบอร์โทร
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  E-mail สาขา
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  สถานะ
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={12} className="px-6 py-8 text-center text-gray-400">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{item.branch_code}</td>
                  <td className="px-4 py-4 text-sm text-gray-700 whitespace-nowrap">{item.branch_name}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 max-w-[12rem] truncate">{item.address || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.org_type || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.company_name || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 text-center whitespace-nowrap">{item.branch_order ?? '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.branch_code_short || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.province || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.phone_number || '-'}</td>
                  <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{item.email || '-'}</td>
                  <td className="px-4 py-4 text-sm whitespace-nowrap">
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
                  <td className="px-4 py-4 text-center whitespace-nowrap">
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

export default BranchSetup;
