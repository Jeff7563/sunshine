import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbX, TbBuildingStore } from 'react-icons/tb';
import { FaPlus, FaFloppyDisk, FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { VendorCompany, VendorCompanyFormData, VendorType, PaymentMethod } from '../types';
import { MOCK_VENDORS as VENDOR_COMPANY_MOCK_DATA } from '@/mocks';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import IsActive from '@/features/parameters/shared/components/IsActive';

const VENDOR_TYPE_OPTIONS = [
  { value: 'goods', label: 'ผู้ขายสินค้า' },
  { value: 'service', label: 'ผู้ให้บริการ' },
  { value: 'goods-service', label: 'ผู้ขายสินค้าและบริการ' },
];

const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'เงินสด' },
  { value: 'transfer', label: 'โอนเงิน' },
  { value: 'cheque', label: 'เช็ค' },
  { value: 'credit', label: 'เครดิต' },
];

const defaultFormData: VendorCompanyFormData = {
  vendor_name: '',
  address: '',
  phone_no: '',
  email: '',
  credit_term_days: 0,
  vendor_type: 'goods',
  account_code: '',
  customer_ref_id: '',
  tax_id: '',
  org_type: 'head-office',
  branch_no: '',
  default_payment_method: 'cash',
  remark: '',
  is_active: true,
};

const VendorPage = () => {
  const [items, setItems] = useState<VendorCompany[]>(VENDOR_COMPANY_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<VendorCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['vendor_name', 'phone_no', 'tax_id'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.vendor_name || !formData.phone_no) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกชื่อผู้ขาย และเบอร์โทรศัพท์',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (formData.org_type === 'branch' && !formData.branch_no) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณาระบุหมายเลขสาขา',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (editingId !== null) {
      setItems((prev) =>
        prev.map((item) => (item.vendor_id === editingId ? { ...item, ...formData } : item))
      );
    } else {
      const newItem: VendorCompany = { vendor_id: Date.now(), ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    Swal.fire({
      icon: 'success',
      title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      text: editingId !== null ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
      confirmButtonColor: '#f97316',
    });

    resetForm();
  };

  const handleEdit = (item: VendorCompany) => {
    setEditingId(item.vendor_id);
    const { vendor_id, ...editable } = item;
    setFormData(editable);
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
        setItems((prev) => prev.filter((item) => item.vendor_id !== id));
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

  const set = (field: keyof VendorCompanyFormData) => (value: string | number | boolean) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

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
          title={editingId !== null ? 'แก้ไขข้อมูลผู้ขาย' : 'เพิ่มข้อมูลผู้ขายใหม่'}
          icon={TbBuildingStore}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Row 1 */}
            <FormInput
              label="ชื่อผู้ขาย"
              placeholder="ระบุชื่อผู้ขาย / ชื่อบริษัท"
              value={formData.vendor_name}
              onChange={(v) => set('vendor_name')(String(v))}
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="ระบุเบอร์โทรศัพท์"
              type="tel"
              value={formData.phone_no}
              onChange={(v) => set('phone_no')(String(v))}
              required
            />

            {/* Address full width */}
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="ที่อยู่"
                placeholder="ระบุที่อยู่"
                type="textarea"
                rows={3}
                value={formData.address}
                onChange={(v) => set('address')(String(v))}
              />
            </div>

            {/* Row 3 */}
            <FormInput
              label="E-mail"
              placeholder="example@vendor.com"
              type="email"
              value={formData.email}
              onChange={(v) => set('email')(String(v))}
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
                value={formData.tax_id}
                onChange={(v) => set('tax_id')(String(v))}
            />
            <FormInput
              label="เครดิต (วัน)"
              placeholder="ระบุจำนวนวันเครดิต"
              type="number"
                value={formData.credit_term_days}
                onChange={(v) => set('credit_term_days')(Number(v))}
            />

            {/* Row 4 */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">
                ประเภทผู้ขาย <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.vendor_type}
                onChange={(e) => set('vendor_type')(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              >
                {VENDOR_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <FormInput
              label="รหัสบัญชี"
              placeholder="ระบุรหัสบัญชี"
              value={formData.account_code}
              onChange={(v) => set('account_code')(String(v))}
            />
            <FormInput
              label="รหัสลูกค้าอ้างอิง"
              placeholder="ระบุรหัสลูกค้าอ้างอิง"
              value={formData.customer_ref_id}
              onChange={(v) => set('customer_ref_id')(String(v))}
            />

            {/* Row 5 */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">วิธีชำระเงินหลัก</label>
              <select
                value={formData.default_payment_method}
                onChange={(e) => set('default_payment_method')(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
              >
                {PAYMENT_METHOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Org type full width */}
            <div className="lg:col-span-2">
              <OrganizationTypeRadio
                value={formData.org_type}
                onChange={(v) => setFormData((prev) => ({ ...prev, org_type: v, branch_no: '' }))}
                branchValue={formData.branch_no}
                onBranchChange={(v) => set('branch_no')(v)}
                label="ประเภทองค์กร"
              />
            </div>

            {/* Remark full width */}
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="หมายเหตุ"
                placeholder="ระบุหมายเหตุ (ถ้ามี)"
                type="textarea"
                rows={2}
                value={formData.remark}
                onChange={(v) => set('remark')(String(v))}
              />
            </div>

            {/* is_active toggle — controlled, synced with formData.isActive */}
            <div className="flex items-center gap-3">
              <span className="block text-sm font-medium text-gray-700">สถานะการใช้งาน</span>
              <div
                onClick={() => set('is_active')(!formData.is_active)}
                className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                  formData.is_active ? 'bg-orange-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                    formData.is_active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
              <span className={`text-sm font-semibold ${formData.is_active ? 'text-orange-500' : 'text-gray-400'}`}>
                {formData.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
            >
              {editingId !== null ? (
                <>
                  <FaFloppyDisk className="w-4 h-4" />
                  อัพเดตข้อมูล
                </>
              ) : (
                <><FaFloppyDisk className="w-4 h-4" />บันทึกข้อมูล</>
              )}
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

      {/* Data Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <FaListUl className="text-orange-400 w-3.5 h-3.5" />
              รายการผู้ขาย
            </h3>
          </div>
          <span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
        </div>
        <div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
          <div className="w-72">
            <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อผู้ขาย, เบอร์โทร, เลขภาษี..." />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 text-left">รหัสผู้ขาย</th>
                <th className="px-4 py-4 text-left">ชื่อผู้ขาย</th>
                <th className="px-4 py-4 text-left">ประเภทองค์กร</th>
                <th className="px-4 py-4 text-left">เบอร์โทรศัพท์</th>
                <th className="px-4 py-4 text-left">เครดิต (วัน)</th>
                <th className="px-4 py-4 text-left">สถานะ</th>
                <th className="px-4 py-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400 font-medium">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.vendor_id} className="hover:bg-orange-50/40 transition-all">
                    <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.vendor_id}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.vendor_name}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      {item.org_type === 'head-office' ? 'สำนักงานใหญ่' : `สาขาที่ ${item.branch_no || '-'}`}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.phone_no}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.credit_term_days} วัน</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.is_active
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            : 'bg-gray-100 text-gray-500 border border-gray-200'
                        }`}
                      >
                        {item.is_active ? 'ใช้งาน' : 'ไม่ใช้งาน'}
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
                          onClick={() => handleDelete(item.vendor_id)}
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

export default VendorPage;
