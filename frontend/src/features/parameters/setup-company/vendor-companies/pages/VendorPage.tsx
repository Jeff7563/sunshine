import { useState, useMemo } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbBuildingStore } from 'react-icons/tb';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import OrganizationTypeRadio from '../../shared/components/OrganizationTypeRadio';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { VendorCompany, VendorCompanyFormData, VendorType, PaymentMethod } from '../types';

const VENDOR_TYPE_OPTIONS: { value: VendorType; label: string }[] = [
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
  vendorId: '',
  vendorName: '',
  address: '',
  phoneNo: '',
  email: '',
  creditTermDays: 0,
  vendorType: 'goods',
  accountCode: '',
  customerRefId: '',
  taxId: '',
  orgType: 'head-office',
  branchNo: '',
  defaultPaymentMethod: 'cash',
  remark: '',
  isActive: true,
};

const initialData: VendorCompany[] = [
  {
    id: 1,
    vendorId: 'VND001',
    vendorName: 'บริษัท ตัวอย่าง ซัพพลาย จำกัด',
    address: '123 ถนนสุขุมวิท กรุงเทพมหานคร 10110',
    phoneNo: '02-111-2222',
    email: 'info@example-supply.co.th',
    creditTermDays: 30,
    vendorType: 'goods',
    accountCode: 'AP-001',
    customerRefId: 'CUST-REF-001',
    taxId: '1234567890123',
    orgType: 'head-office',
    branchNo: '',
    defaultPaymentMethod: 'transfer',
    remark: '',
    isActive: true,
  },
];

const VendorPage = () => {
  const [items, setItems] = useState<VendorCompany[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<VendorCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['vendorId', 'vendorName', 'phoneNo', 'taxId'],
      }),
    [items, searchTerm]
  );

  const handleSubmit = () => {
    if (!formData.vendorId || !formData.vendorName || !formData.phoneNo) {
      Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลไม่ครบถ้วน',
        text: 'กรุณากรอกรหัสผู้ขาย, ชื่อผู้ขาย และเบอร์โทรศัพท์',
        confirmButtonColor: '#f97316',
      });
      return;
    }

    if (formData.orgType === 'branch' && !formData.branchNo) {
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
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
    } else {
      const newItem: VendorCompany = { id: Date.now(), ...formData };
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

  const set = (field: keyof VendorCompanyFormData) => (value: string | number | boolean) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6">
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
          title={editingId !== null ? 'แก้ไขข้อมูลผู้ขาย' : 'เพิ่มข้อมูลผู้ขายใหม่'}
          icon={TbBuildingStore}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Row 1 */}
            <FormInput
              label="รหัสผู้ขาย"
              placeholder="ระบุรหัสผู้ขาย"
              value={formData.vendorId}
              onChange={(v) => set('vendorId')(String(v))}
              required
            />
            <FormInput
              label="ชื่อผู้ขาย"
              placeholder="ระบุชื่อผู้ขาย / ชื่อบริษัท"
              value={formData.vendorName}
              onChange={(v) => set('vendorName')(String(v))}
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="ระบุเบอร์โทรศัพท์"
              type="tel"
              value={formData.phoneNo}
              onChange={(v) => set('phoneNo')(String(v))}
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
              value={formData.taxId}
              onChange={(v) => set('taxId')(String(v))}
            />
            <FormInput
              label="เครดิต (วัน)"
              placeholder="ระบุจำนวนวันเครดิต"
              type="number"
              value={formData.creditTermDays}
              onChange={(v) => set('creditTermDays')(Number(v))}
            />

            {/* Row 4 */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">
                ประเภทผู้ขาย <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.vendorType}
                onChange={(e) => set('vendorType')(e.target.value)}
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
              value={formData.accountCode}
              onChange={(v) => set('accountCode')(String(v))}
            />
            <FormInput
              label="รหัสลูกค้าอ้างอิง"
              placeholder="ระบุรหัสลูกค้าอ้างอิง"
              value={formData.customerRefId}
              onChange={(v) => set('customerRefId')(String(v))}
            />

            {/* Row 5 */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">วิธีชำระเงินหลัก</label>
              <select
                value={formData.defaultPaymentMethod}
                onChange={(e) => set('defaultPaymentMethod')(e.target.value)}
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
                value={formData.orgType}
                onChange={(v) => setFormData((prev) => ({ ...prev, orgType: v, branchNo: '' }))}
                branchValue={formData.branchNo}
                onBranchChange={(v) => set('branchNo')(v)}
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
                onClick={() => set('isActive')(!formData.isActive)}
                className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                  formData.isActive ? 'bg-green-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
                    formData.isActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
              <span className={`text-sm ${formData.isActive ? 'text-green-600' : 'text-red-500'}`}>
                {formData.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId !== null ? (
                <>
                  <TbEdit className="w-4 h-4" />
                  บันทึกการแก้ไข
                </>
              ) : (
                'บันทึกข้อมูล'
              )}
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

      {/* Data Table */}
      <FormSection
        title="รายการผู้ขาย"
        icon={TbBuildingStore}
        rightContent={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อผู้ขาย, เบอร์โทร, เลขภาษี..."
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  รหัสผู้ขาย
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ชื่อผู้ขาย
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  ประเภทองค์กร
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  เบอร์โทรศัพท์
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  เครดิต (วัน)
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
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                    {searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">{item.vendorId}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.vendorName}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">
                      {item.orgType === 'head-office'
                        ? 'สำนักงานใหญ่'
                        : `สาขาที่ ${item.branchNo || '-'}`}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.phoneNo}</td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.creditTermDays} วัน</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {item.isActive ? 'ใช้งาน' : 'ไม่ใช้งาน'}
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
      </FormSection>
    </div>
  );
};

export default VendorPage;
