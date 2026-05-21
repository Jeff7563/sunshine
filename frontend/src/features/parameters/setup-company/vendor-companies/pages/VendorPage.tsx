import { useState, useMemo, useEffect } from 'react';
import { TbPlus, TbX, TbBuildingStore } from 'react-icons/tb';
import { FaStore } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import type { LookupColumn } from '../../../../../components/LookupModal';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import FormInput from '../../../shared/components/FormInput';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import IsActive from '@/features/parameters/shared/components/IsActive';
import AddDataButton from '@/features/parameters/shared/components/AddDataButton';
import ActionButtons from '../../../shared/components/ActionButtons';
import { useVendorCompany } from '@/regionAPI';
import { LookupInput } from '@/components';
import type { OgVendorCompanyRecord as VendorCompany, OgVendorCompanyUpsertPayload as VendorCompanyFormData } from '@/regionAPI';
import {
  chartOfAccountsApi,
  type ChartOfAccountLookupItem,
} from "../services/chartOfAccountsApi";
import {
  customersApi,
  type CustomerLookupItem,
} from "../services/customersApi";

const VENDOR_TYPE_OPTIONS = [
  ///เปลี่ยนเป็น นิติบุคคล หรือ บุคคลธรรมดา T_T
  { value: "company", label: "นิติบุคคล" },
  { value: "individual", label: "บุคคลธรรมดา" },
] as const;

const ACCOUNT_COLUMNS: LookupColumn[] = [
  { key: "account_code", label: "รหัสบัญชี", width: "30%" },
  { key: "account_name", label: "ชื่อบัญชี", width: "70%" },
];

const CUSTOMER_COLUMNS: LookupColumn[] = [
  { key: "customer_code", label: "รหัสลูกค้า", width: "30%" },
  { key: "customer_name", label: "ชื่อลูกค้า", width: "70%" },
];

const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'เงินสด' },
  { value: 'transfer', label: 'เงินโอน' },
  { value: 'cheque', label: 'เช็ค' },
  { value: 'credit', label: 'เครดิต' },
] as const;

const defaultFormData: VendorCompanyFormData = {
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: '',
  vendor_type: "company", //ค่าเริ่มต้นเป็นนิติบุคคล T-T
  account_code: "",
  customer_ref_id: "",
  tax_id: "",
  org_type: "head-office",
  branch_no: "",
  default_payment_method: "cash",
  remark: "",
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

type VendorFormErrors = Partial<Record<keyof VendorCompanyFormData, string>>;

const validateVendorForm = (data: VendorCompanyFormData): VendorFormErrors => {
  const errors: VendorFormErrors = {};

  if (!data.vendor_name.trim()) errors.vendor_name = "กรุณาระบุชื่อผู้ขาย";
  if (!data.phone_no.trim()) errors.phone_no = "กรุณาระบุเบอร์โทรศัพท์";
  if (!data.vendor_type) errors.vendor_type = "กรุณาเลือกประเภทผู้ขาย";
  if (!data.default_payment_method) {
    errors.default_payment_method = "กรุณาเลือกวิธีการชำระเงิน";
  }
  if (data.org_type === "branch" && !data.branch_no.trim()) {
    errors.branch_no = "กรุณาระบุรหัสสาขา";
  }

  return errors;
};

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
  const [formErrors, setFormErrors] = useState<VendorFormErrors>({});

  // Lookup state
  const [accountLookupData, setAccountLookupData] = useState<
    ChartOfAccountLookupItem[]
  >([]);
  const [customerLookupData, setCustomerLookupData] = useState<
    CustomerLookupItem[]
  >([]);

  const loadLookupData = async () => {
    try {
      const [accounts, customers] = await Promise.all([
        chartOfAccountsApi.getAll(),
        customersApi.getAll(),
      ]);
      setAccountLookupData(accounts);
      setCustomerLookupData(customers);
    } catch (error) {
      setAccountLookupData([]);
      setCustomerLookupData([]);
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

  useEffect(() => {
    loadLookupData();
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
      header: "เลขประจำตัวผู้เสียภาษี",
      key: "tax_id",
      width: "15%",
      render: (item: VendorCompany) => item.tax_id || "-",
    },
    {
      header: "ประเภท",
      key: "vendor_type",
      width: "10%",
      render: (item: VendorCompany) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.vendor_type === "company"
              ? "bg-orange-50 text-orange-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.vendor_type === "company" ? "นิติบุคคล" : "บุคคลธรรมดา"}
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

    if (formData.org_type === "branch" && !formData.branch_no) {
      await Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสสาขา");
      return;
    }

    try {
      if (editingId) {
        await updateVendorCompany(editingId, formData);
      } else {
        await createVendorCompany(formData);
      }

      await Alert.success(
        editingId ? "แก้ไขข้อมูลสำเร็จ" : "บันทึกข้อมูลสำเร็จ",
        editingId
          ? "ข้อมูลผู้ขายได้รับการอัปเดตเรียบร้อย"
          : "เพิ่มข้อมูลผู้ขายใหม่เรียบร้อย",
      );

      resetForm();
    } catch (err) {
      console.error("Submit error:", err);
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลผู้ขายได้");
    }
  };

  const handleEdit = (item: VendorCompany) => {
    setEditingId(item.vendor_id);
    // Ensure all fields have fallback values
    setFormData({
      vendor_name: item.vendor_name || "",
      address: item.address || "",
      phone_no: item.phone_no || "",
      email: item.email || "",
      credit_term_days: item.credit_term_days || 0,
      vendor_type: item.vendor_type || "goods",
      account_code: item.account_code || "",
      customer_ref_id: item.customer_ref_id || "",
      tax_id: item.tax_id || "",
      org_type: item.org_type || "head-office",
      branch_no: item.branch_no || "",
      default_payment_method: item.default_payment_method || "cash",
      remark: item.remark || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจว่าต้องการลบข้อมูลผู้ขายรายนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;

    try {
      await deleteVendorCompany(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลผู้ขายถูกลบเรียบร้อย");
    } catch (err) {
      console.error("Delete error:", err);
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลผู้ขายได้");
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setFormErrors({});
    setEditingId(null);
    setShowForm(false);
  };

  const set = (field: keyof VendorCompanyFormData) => (value: string | number | boolean) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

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
          placeholder="ค้นหาชื่อเจ้าหนี้, เบอร์โทรศัพท์, เลขประจำตัวผู้เสียภาษี..."
        />
      </div>
      {!showForm && editingId === null && (
        <AddDataButton onClick={() => setShowForm(true)} />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เจ้าหนี้"
        subtitle="จัดการรายชื่อบริษัทเจ้าหนี้"
        icon={TbBuildingStore}
      />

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
          {Object.keys(formErrors).length > 0 && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {Object.values(formErrors)[0]}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Row 1 */}
            <FormInput
              label="ชื่อเจ้าหนี้ / บริษัท"
              placeholder="ระบุชื่อบริษัท / เจ้าหนี้"
              value={formData.vendor_name}
              onChange={(value) => setFormData({ ...formData, vendor_name: String(value) })}
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="ระบุเบอร์โทรศัพท์"
              type="tel"
              value={formData.phone_no}
              onChange={(value) => setFormData({ ...formData, phone_no: String(value) })}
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
                onChange={(value) =>
                  setFormData({ ...formData, address: String(value) })
                }
              />
            </div>

            {/* Row 3 */}
            <FormInput
              label="E-mail"
              placeholder="example@vendor.com"
              type="email"
              value={formData.email}
              onChange={(value) => setFormData({ ...formData, email: String(value) })}
            />
            <FormInput
              label="เครดิต (วัน)"
              placeholder="กรอกเครดิต"
              type="number"
              value={formData.credit_term_days}
              onChange={(value) =>
                setFormData({ ...formData, credit_term_days: Number(value) })
              }
            />
            <LookupInput
              label="รหัสบัญชี"
              placeholder="คลิกเพื่อค้นหาบัญชี..."
              value={formData.account_code}
              displayValue={getAccountDisplay(formData.account_code)}
              onChange={(value) =>
                setFormData({ ...formData, account_code: value })
              }
              onSelect={(item: ChartOfAccountLookupItem) =>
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
              displayValue={getCustomerDisplay(formData.customer_ref_id)}
              onChange={(value) =>
                setFormData({ ...formData, customer_ref_id: String(value) })
              }
              onSelect={(item: CustomerLookupItem) =>
                setFormData({
                  ...formData,
                  customer_ref_id: String(item.customer_code),
                })
              }
              lookupColumns={CUSTOMER_COLUMNS}
              lookupData={customerLookupData}
              lookupTitle="ค้นหารหัสลูกหนี้"
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="ระบุเลขผู้เสียภาษี 13 หลัก"
              value={formData.tax_id}
              onChange={(value) =>
                setFormData({ ...formData, tax_id: String(value) })
              }
            />
            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">
                ประเภทนิติบุคคล
              </span>
              <select
                value={formData.vendor_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    vendor_type: e.target.value as any,
                  })
                }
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
              <span className="block text-sm font-medium text-gray-700">
                วิธีการชำระเงินหลัก
              </span>
              <select
                value={formData.default_payment_method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    default_payment_method: e.target.value as any,
                  })
                }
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
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-200/50"
            >
              {editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
