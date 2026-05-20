import { useState, useMemo, useEffect } from 'react';
import { TbPlus, TbX, TbBuildingStore } from 'react-icons/tb';
import { FaStore } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import IsActive from '@/features/parameters/shared/components/IsActive';
import ActionButtons from '../../../shared/components/ActionButtons';
import { useVendorCompany } from '@/regionAPI';
import type { OgVendorCompanyRecord as VendorCompany, OgVendorCompanyUpsertPayload as VendorCompanyFormData } from '@/regionAPI';

const VENDOR_TYPE_OPTIONS = [
  { value: "COMPANY", label: "นิติบุคคล" },
  { value: "PERSON", label: "บุคคลธรรมดา" },
] as const;

const ORG_TYPE_OPTIONS = [
  { value: "HQ", label: "สำนักงานใหญ่" },
  { value: "BRANCH", label: "สาขา" },
] as const;

const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'เงินสด' },
  { value: 'transfer', label: 'เงินโอน' },
  { value: 'cheque', label: 'เช็ค' },
  { value: 'credit', label: 'เครดิต' },
] as const;

const defaultFormData: VendorCompanyFormData = {
  vendor_id: 0,
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: 0,
  vendor_type: "COMPANY",
  account_code: "",
  customer_ref_id: "",
  vendor_ref_id: "",
  tax_id: "",
  org_type: "HQ",
  branch_no: "",
  default_payment_method: "CASH",
  remark: "",
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

type VendorLookupItem = Pick<VendorCompany, "vendor_id" | "vendor_name" | "vendor_type">;

const VendorPage = () => {
  const {
    data: items,
    loading,
    error,
    createVendorCompany,
    updateVendorCompany,
    deleteVendorCompany,
  } = useVendorCompany();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<VendorCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<VendorFormErrors>({});

  // Lookup state
  const [accountLookupData, setAccountLookupData] = useState<ChartOfAccountLookupItem[]>([]);
  const [customerLookupData, setCustomerLookupData] = useState<CustomerLookupItem[]>([]);
  const [vendorLookupData, setVendorLookupData] = useState<VendorLookupItem[]>([]);

  const loadLookupData = async () => {
    try {
      const [accounts, customers, vendors] = await Promise.all([
        chartOfAccountsApi.getAll(),
        customersApi.getAll(),
        vendorCompanyApi.getAll(),
      ]);
      setAccountLookupData(accounts);
      setCustomerLookupData(customers);
      setVendorLookupData(vendors);
    } catch (error) {
      setAccountLookupData([]);
      setCustomerLookupData([]);
      setVendorLookupData([]);
    }
  };

  const getAccountDisplay = (code: string): string => {
    if (!code) return "";
    const account = accountLookupData.find(
      (item) => String(item.account_code) === code,
    );
    return account ? `${code} - ${String(account.account_name || "")}` : code;
  };

  const getCustomerDisplay = (code: string): string => {
    if (!code) return "";
    const customer = customerLookupData.find(
      (item) => String(item.customer_code) === code,
    );
    return customer
      ? `${code} - ${String(customer.customer_name || "")}`
      : code;
  };

  const getVendorDisplay = (code: string): string => {
    if (!code) return "";
    const vendor = vendorLookupData.find(
      (item) => String(item.vendor_id) === code,
    );
    return vendor ? `${code} - ${String(vendor.vendor_name || "")}` : code;
  };

  useEffect(() => {
    loadLookupData();
  }, []);

  const loadVendors = async () => {
    try {
      setLoading(true);
      const data = await vendorCompanyApi.getAll();
      setItems(data);
    } catch (error) {
      await Alert.error("โหลดข้อมูลไม่สำเร็จ", "กรุณาลองใหม่ภายหลัง");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["vendor_name", "phone_no", "tax_id"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<VendorCompany>[] = [
    {
      header: "ชื่อผู้เขาเจ้าหนี้",
      key: "vendor_name",
      width: "35%",
    },
    {
      header: "เบอร์โทรศัพท์",
      key: "phone_no",
      width: "15%",
      render: (item: VendorCompany) => item.phone_no || "-",
    },
    {
      header: 'เลขประจำตัวผู้เสียภาษี',
      key: 'tax_id',
      width: '15%',
      render: (item: VendorCompany) => item.tax_id || '-',
    },
    {
      header: "ประเภท",
      key: "vendor_type",
      width: "10%",
      render: (item: VendorCompany) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.vendor_type === "COMPANY"
              ? "bg-orange-50 text-orange-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.vendor_type === "COMPANY" ? "นิติบุคคล" : "บุคคลธรรมดา"}
        </span>
      ),
    },
        {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item: VendorCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.vendor_id)}
        />
      ),
    },
  ];

  const clearFieldError = (field: keyof VendorCompanyFormData) => {
    setFormErrors((prev: VendorFormErrors) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const applyFormUpdate = (
    updater: (prev: VendorCompanyFormData) => VendorCompanyFormData,
    fieldsToValidate: (keyof VendorCompanyFormData)[],
  ) => {
    setFormData((prev) => {
      const next = updater(prev);
      const validationErrors = validateVendorForm(next);

      setFormErrors((prevErrors) => {
        const updated = { ...prevErrors };
        fieldsToValidate.forEach((field) => {
          const message = validationErrors[field];
          if (message) {
            updated[field] = message;
          } else {
            delete updated[field];
          }
        });
        return updated;
      });

      return next;
    });
  };

  const handleSubmit = async () => {
    const errors = validateVendorForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return;
    }

    if (formData.org_type === 'branch' && !formData.branch_no) {
      await Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสสาขา');
      return;
    }

    try {
      if (editingId) {
        await updateVendorCompany(editingId, formData);
      } else {
        await createVendorCompany(formData);
      }

      await Alert.success(
        editingId ? 'แก้ไขข้อมูลสำเร็จ' : 'บันทึกข้อมูลสำเร็จ',
        editingId ? 'ข้อมูลผู้ขายได้รับการอัปเดตเรียบร้อย' : 'เพิ่มข้อมูลผู้ขายใหม่เรียบร้อย',
      );

      resetForm();
    } catch (err) {
      console.error('Submit error:', err);
      await Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลผู้ขายได้');
    }
  };

  const handleEdit = (item: VendorCompany) => {
    setEditingId(item.vendor_id);
    const { vendor_id, id, ...editable } = item;
    // Ensure all fields have fallback string values
    setFormData({
      vendor_name: editable.vendor_name || '',
      address: editable.address || '',
      phone_no: editable.phone_no || '',
      email: editable.email || '',
      credit_term_days: editable.credit_term_days || 0,
      vendor_type: editable.vendor_type || 'goods',
      account_code: editable.account_code || '',
      customer_ref_id: editable.customer_ref_id || '',
      tax_id: editable.tax_id || '',
      org_type: editable.org_type || 'head-office',
      branch_no: editable.branch_no || '',
      default_payment_method: editable.default_payment_method || 'cash',
      remark: editable.remark || '',
      is_active: editable.is_active !== undefined ? editable.is_active : true,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณแน่ใจว่าต้องการลบข้อมูลผู้ขายรายนี้?', 'ยืนยันการลบ');
    if (!result.isConfirmed) return;

    try {
      await deleteVendorCompany(id);
      await Alert.success('ลบสำเร็จ', 'ข้อมูลผู้ขายถูกลบเรียบร้อย');
    } catch (err) {
      console.error('Delete error:', err);
      await Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลผู้ขายได้');
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setFormErrors({});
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
          เพิ่มผู้ขาย
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อผู้ขาย, เบอร์โทรศัพท์, เลขประจำตัวผู้เสียภาษี..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="ผู้ขาย" subtitle="Setup Vendor Companies - จัดการรายชื่อบริษัทผู้ขายคู่ค้า" icon={TbBuildingStore} />

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลเจ้าหนี้" : "เพิ่มข้อมูลเจ้าหนี้ใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อผู้ขาย"
              placeholder="ระบุชื่อบริษัท / ผู้ขาย"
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
                placeholder="ระบุที่อยู่"
                type="textarea"
                rows={3}
                value={formData.address}
                onChange={(value) =>
                  setFormData({ ...formData, address: String(value) })
                }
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
              placeholder="กรอกเครดิตเทอม"
              type="number"
              value={formData.credit_term_days}
              onChange={(value) => setFormData({ ...formData, credit_term_days: Number(value) })}
            />
            <FormInput
              label="รหัสบัญชี"
              placeholder="คลิกเพื่อค้นหาบัญชี..."
              value={formData.account_code}
              displayValue={getAccountDisplay(formData.account_code)}
              onChange={(val) =>
                setFormData({ ...formData, account_code: val })
              }
              onSelect={(item) =>
                setFormData({
                  ...formData,
                  account_code: String(item.account_code),
                })
              }
              lookupColumns={ACCOUNT_COLUMNS}
              lookupData={accountLookupData}
              lookupTitle="ค้นหารหัสบัญชี"
              displayKey="account_name"
            />
            <LookupInput
              label="รหัสด้านลูกหนี้"
              placeholder="คลิกเพื่อค้นหาลูกค้า..."
              value={formData.customer_ref_id}
              onChange={(value) => setFormData({ ...formData, customer_ref_id: String(value) })}
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="ระบุเลขผู้เสียภาษี 13 หลัก"
              value={formData.tax_id}
              onChange={(value) => setFormData({ ...formData, tax_id: String(value) })}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="ประเภทนิติบุคคล"
                type="select"
                value={formData.vendor_type}
                onChange={(e) => setFormData({ ...formData, vendor_type: e.target.value as any })}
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
              <span className="block text-sm font-medium text-gray-700">วิธีการชำระเงินหลัก</span>
              <select
                value={formData.default_payment_method}
                onChange={(e) => setFormData({ ...formData, default_payment_method: e.target.value as any })}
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
              <IsActive
                value={formData.is_active}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
        title="รายชื่อผู้ขาย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaStore}
        columns={columns}
        data={paginatedItems}
        loading={loading}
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
