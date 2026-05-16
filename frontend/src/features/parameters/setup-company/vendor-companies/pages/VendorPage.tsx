import { useState, useMemo, useEffect } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbBuildingStore } from 'react-icons/tb';
import { FaStore } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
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
  { value: 'goods_service', label: 'ผู้ขายสินค้าและบริการ' },
] as const;

const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'เงินสด' },
  { value: 'transfer', label: 'โอนเงิน' },
  { value: 'cheque', label: 'เช็ค' },
  { value: 'credit', label: 'เครดิต' },
] as const;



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

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const VendorPage = () => {
  const [items, setItems] = useState<VendorCompany[]>(VENDOR_COMPANY_MOCK_DATA);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<VendorCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ['vendor_name', 'phone_no', 'tax_id'],
      }),
    [items, searchTerm]
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<VendorCompany>[] = [
    {
      header: 'ชื่อผู้ขาย',
      key: 'vendor_name',
      width: '35%',
    },
    {
      header: 'เบอร์โทรศัพท์',
      key: 'phone_no',
      width: '15%',
      render: (item: VendorCompany) => item.phone_no || '-',
    },
    {
      header: 'เลขประจำตัวภาษี',
      key: 'tax_id',
      width: '15%',
      render: (item: VendorCompany) => item.tax_id || '-',
    },
    {
      header: 'ประเภทผู้ขาย',
      key: 'vendor_type',
      width: '15%',
      render: (item: VendorCompany) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          item.vendor_type === 'goods'
            ? 'bg-orange-50 text-orange-700'
            : item.vendor_type === 'service'
            ? 'bg-green-50 text-green-700'
            : 'bg-blue-50 text-blue-700'
        }`}>
          {item.vendor_type === 'goods' ? 'ผู้ขายสินค้า' : item.vendor_type === 'service' ? 'ผู้ให้บริการ' : 'ผู้ขายสินค้าและบริการ'}
        </span>
      ),
    },
    {
      header: 'จัดการ',
      align: 'center',
      width: '10%',
      render: (item: VendorCompany) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.vendor_id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.vendor_name || !formData.phone_no) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อผู้ขาย และเบอร์โทรศัพท์');
      return;
    }

    if (formData.org_type === 'branch' && !formData.branch_no) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุหมายเลขสาขา');
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.vendor_id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newId = Date.now();
      const newItem: VendorCompany = { id: newId, vendor_id: newId, ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
      editingId ? 'ข้อมูลถูกอัพเดตเรียบร้อยแล้ว' : 'ข้อมูลถูกบันทึกเรียบร้อยแล้ว',
    );

    resetForm();
  };

  const handleEdit = (item: VendorCompany) => {
    setEditingId(item.vendor_id);
    const { vendor_id, ...editable } = item;
    setFormData(editable);
    setShowForm(true);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;
    setItems((prev) => prev.filter((item) => item.vendor_id !== id));
    await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อผู้ขาย, เบอร์โทรศัพท์, เลขภาษี..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ผู้ขาย" subtitle="Setup Vendor Companies - จัดการข้อมูลผู้ขาย" icon={TbBuildingStore} />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? 'แก้ไขข้อมูลผู้ขาย' : 'เพิ่มข้อมูลผู้ขายใหม่'}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อผู้ขาย"
              placeholder="ระบุชื่อผู้ขาย / บริษัท"
              value={formData.vendor_name}
              onChange={(value) => setFormData({ ...formData, vendor_name: String(value) })}
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="เช่น 02-555-1234"
              type="tel"
              value={formData.phone_no}
              onChange={(value) => setFormData({ ...formData, phone_no: String(value) })}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label="ที่อยู่"
                placeholder="ที่อยู่"
                type="textarea"
                rows={3}
                value={formData.address}
                onChange={(value) => setFormData({ ...formData, address: String(value) })}
              />
            </div>
            <FormInput
              label="E-mail"
              placeholder="example@vendor.com"
              type="email"
              value={formData.email}
              onChange={(value) => setFormData({ ...formData, email: String(value) })}
            />
            <FormInput
              label="เครดิตเทอม (วัน)"
              placeholder="ระบุจำนวน (วัน)"
              type="number"
              value={formData.credit_term_days}
              onChange={(value) => setFormData({ ...formData, credit_term_days: Number(value) })}
            />
            <FormInput
              label="รหัสบัญชี"
              placeholder="ระบุรหัสบัญชี"
              value={formData.account_code}
              onChange={(value) => setFormData({ ...formData, account_code: String(value) })}
            />
            <FormInput
              label="รหัสลูกค้าอ้างอิง"
              placeholder="ระบุรหัสลูกค้าอ้างอิง"
              value={formData.customer_ref_id}
              onChange={(value) => setFormData({ ...formData, customer_ref_id: String(value) })}
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="เลขประจำตัวผู้เสียภาษี"
              value={formData.tax_id}
              onChange={(value) => setFormData({ ...formData, tax_id: String(value) })}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">ประเภทผู้ขาย</span>
              <select
                value={formData.vendor_type}
                onChange={(e) => setFormData({ ...formData, vendor_type: e.target.value as VendorType })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                {VENDOR_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">วิธีชำระเงินหลัก</span>
              <select
                value={formData.default_payment_method}
                onChange={(e) => setFormData({ ...formData, default_payment_method: e.target.value as PaymentMethod })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                {PAYMENT_METHOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
             <IsActive value={formData.is_active} onChange={(v) => setFormData({ ...formData, is_active: v })} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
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

      <DashboardMainTable
        title="รายการผู้ขาย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaStore}
        columns={columns}
        data={paginatedItems}
        loading={false}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default VendorPage;
