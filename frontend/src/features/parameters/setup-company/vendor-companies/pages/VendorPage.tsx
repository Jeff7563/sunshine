import { useState, useMemo, useEffect } from "react";
import { TbPlus, TbX, TbBuildingStore } from "react-icons/tb";
import { FaStore } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import SearchFilter from "../../../shared/components/SearchFilter";
import { filterItems } from "../../../shared/utils/filterUtils";
import type {
  VendorCompany,
  VendorCompanyFormData,
  VendorType,
  PaymentMethod,
  OrgType,
} from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import FormInput from "../../../shared/components/FormInput";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";
import LookupInput from "@/components/LookupInput";
import { type LookupColumn } from "@/components/LookupModal";
import { vendorCompanyApi } from "../services/vendorCompanyApi";
import { chartOfAccountsApi } from "../services/chartOfAccountsApi";
import { customersApi } from "../services/customersApi";

const ACCOUNT_COLUMNS: LookupColumn[] = [
  { key: "account_code", label: "รหัสบัญชี", width: "150px" },
  { key: "account_name_th", label: "ชื่อบัญชี (ไทย)" },
  { key: "account_type", label: "ประเภทบัญชี", width: "120px" },
];

const CUSTOMER_COLUMNS: LookupColumn[] = [
  { key: "customer_code", label: "รหัสลูกค้า", width: "150px" },
  { key: "customer_name", label: "ชื่อลูกค้า" },
  { key: "phone_no", label: "เบอร์โทร", width: "120px" },
];

const VENDOR_TYPE_OPTIONS = [
  { value: "COMPANY", label: "นิติบุคคล" },
  { value: "PERSON", label: "บุคคลธรรมดา" },
] as const;

const ORG_TYPE_OPTIONS = [
  { value: "HQ", label: "สำนักงานใหญ่" },
  { value: "BRANCH", label: "สาขา" },
] as const;

const PAYMENT_METHOD_OPTIONS = [
  { value: "CASH", label: "เงินสด" },
  { value: "TRANSFER", label: "โอนเงิน" },
  { value: "CHEQUE", label: "เช็ค" },
  { value: "CREDIT", label: "เครดิต" },
] as const;

const defaultFormData: VendorCompanyFormData = {
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: "",
  vendor_type: "COMPANY",
  account_code: "",
  customer_ref_id: "",
  tax_id: "",
  org_type: "HQ",
  branch_no: "",
  default_payment_method: "CASH",
  remark: "",
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const VendorPage = () => {
  const [items, setItems] = useState<VendorCompany[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<VendorCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);

  // Lookup state
  const [accountLookupData, setAccountLookupData] = useState<
    Record<string, unknown>[]
  >([]);
  const [customerLookupData, setCustomerLookupData] = useState<
    Record<string, unknown>[]
  >([]);

  const loadLookupData = async () => {
    try {
      const [accounts, customers] = await Promise.all([
        chartOfAccountsApi.getAll(),
        customersApi.getAll(),
      ]);
      setAccountLookupData(accounts as Record<string, unknown>[]);
      setCustomerLookupData(customers as Record<string, unknown>[]);
    } catch (error) {
      setAccountLookupData([]);
      setCustomerLookupData([]);
    }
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
      header: "เลขประจำตัวภาษี",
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
    if (!formData.vendor_name || !formData.phone_no) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณาระบุชื่อเจ้าหนี้และเบอร์โทรศัพท์",
      );
      return;
    }

    if (formData.org_type === "BRANCH" && !formData.branch_no) {
      await Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุหมายเลขสาขา");
      return;
    }

    try {
      if (editingId) {
        await vendorCompanyApi.update(editingId, formData);
      } else {
        await vendorCompanyApi.create(formData);
      }
      await Alert.success(
        editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );
      await loadVendors();
      resetForm();
    } catch (error) {
      await Alert.error(
        editingId ? "อัพเดตไม่สำเร็จ" : "บันทึกไม่สำเร็จ",
        "กรุณาลองใหม่ภายหลัง",
      );
    }
  };

  const handleEdit = (item: VendorCompany) => {
    setEditingId(item.vendor_id);
    const { id, ...editable } = item;
    setFormData(editable);
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;
    try {
      await vendorCompanyApi.delete(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
      await loadVendors();
    } catch (error) {
      await Alert.error("ลบไม่สำเร็จ", "กรุณาลองใหม่ภายหลัง");
    }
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
          placeholder="ค้นหาชื่อเจ้าหนี้, เบอร์โทรศัพท์, เลขภาษี..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เจ้าหนี้"
        subtitle="Setup Vendor Companies - จัดการข้อมูลเจ้าหนี้"
        icon={TbBuildingStore}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลเจ้าหนี้" : "เพิ่มข้อมูลเจ้าหนี้ใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อเจ้าหนี้ / บริษัท"
              placeholder="ระบุชื่อเจ้าหนี้ / บริษัท"
              value={formData.vendor_name}
              onChange={(value) =>
                setFormData({ ...formData, vendor_name: String(value) })
              }
              required
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="เช่น 02-555-1234"
              type="tel"
              value={formData.phone_no}
              onChange={(value) =>
                setFormData({ ...formData, phone_no: String(value) })
              }
              required
            />
            <FormInput
              label="E-mail"
              placeholder="example@vendor.com"
              type="email"
              value={formData.email}
              onChange={(value) =>
                setFormData({ ...formData, email: String(value) })
              }
            />
            <div className="md:col-span-2">
              <FormInput
                label="ที่อยู่"
                placeholder="ที่อยู่"
                type="textarea"
                rows={3}
                value={formData.address}
                onChange={(value) =>
                  setFormData({ ...formData, address: String(value) })
                }
              />
            </div>

            <FormInput
              label="เครดิต (วัน)"
              placeholder="ระบุจำนวน (วัน)"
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
              displayKey="account_name_th"
            />
            <LookupInput
              label="รหัสด้านลูกหนี้"
              placeholder="คลิกเพื่อค้นหาลูกค้า..."
              value={formData.customer_ref_id}
              onChange={(val) =>
                setFormData({ ...formData, customer_ref_id: val })
              }
              onSelect={(item) =>
                setFormData({
                  ...formData,
                  customer_ref_id: String(item.customer_code),
                })
              }
              lookupColumns={CUSTOMER_COLUMNS}
              lookupData={customerLookupData}
              lookupTitle="ค้นหารหัสด้านลูกหนี้"
              displayKey="customer_name"
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="เลขประจำตัวผู้เสียภาษี"
              value={formData.tax_id}
              onChange={(value) =>
                setFormData({ ...formData, tax_id: String(value) })
              }
            />
            <div>
              <span className="block text-sm font-medium text-gray-700">
                ประเภทสำนักงาน
              </span>
              <select
                value={formData.org_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    org_type: e.target.value as OrgType,
                  })
                }
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                {ORG_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <FormInput
              label="หมายเลขสาขา"
              placeholder="หมายเลขสาขา"
              value={formData.branch_no}
              onChange={(value) =>
                setFormData({ ...formData, branch_no: String(value) })
              }
              disabled={formData.org_type === "HQ"}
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
                    vendor_type: e.target.value as VendorType,
                  })
                }
                className="w-auto px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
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
                วิธีชำระเงินหลัก
              </span>
              <select
                value={formData.default_payment_method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    default_payment_method: e.target.value as PaymentMethod,
                  })
                }
                className="w-auto px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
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
        title="รายการเจ้าหนี้"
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
