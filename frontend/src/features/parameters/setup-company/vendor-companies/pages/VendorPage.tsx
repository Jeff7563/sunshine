import { useState, useMemo, useEffect } from "react";
import { TbBuildingStore, TbFolder } from "react-icons/tb";
import { FaStore } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import SearchFilter from "../../../shared/components/SearchFilter";
import { filterItems } from "../../../shared/utils/filterUtils";
import type { ColumnDefinition } from "@/components";
import type { LookupColumn } from "@/components/forms/LookupModal";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import FormInput from "../../../shared/components/FormInput";
import { DashboardMainTable } from "@/components";
import LookupModal from "@/components/forms/LookupModal";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import ActionButtons from "../../../shared/components/ActionButtons";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import { useVendorCompany } from "@/regionAPI";
import type {
  OgVendorCompanyRecord as VendorCompany,
  OgVendorCompanyUpsertPayload as VendorCompanyFormData,
} from "@/regionAPI";

import {
  validateForm,
  vendorCompanySchema,
} from "../../../../../utils/validation";

const VENDOR_TYPE_OPTIONS = [
  { value: "company", label: "นิติบุคคล" },
  { value: "individual", label: "บุคคลธรรมดา" },
] as const;

const PAYMENT_METHOD_OPTIONS = [
  { value: "cash", label: "เงินสด" },
  { value: "transfer", label: "เงินโอน" },
  { value: "cheque", label: "เช็ค" },
  { value: "credit", label: "เครดิต" },
] as const;

// Lookup columns
const VENDOR_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "vendor_id", label: "รหัสเจ้าหนี้", width: "20%" },
  { key: "vendor_name", label: "ชื่อเจ้าหนี้", width: "40%" },
  { key: "phone_no", label: "เบอร์โทรศัพท์", width: "25%" },
  { key: "tax_id", label: "เลขประจำตัวผู้เสียภาษี", width: "15%" },
];

const ACCOUNT_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "account_code", label: "รหัสบัญชี", width: "30%" },
  { key: "account_name", label: "ชื่อบัญชี", width: "70%" },
];

const CUSTOMER_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "customer_code", label: "รหัสลูกค้า", width: "30%" },
  { key: "customer_name", label: "ชื่อลูกค้า", width: "70%" },
];

const defaultFormData: VendorCompanyFormData = {
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: "",
  vendor_type: "goods",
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

  // Lookup modal states
  const [showVendorLookup, setShowVendorLookup] = useState(false);
  const [showAccountLookup, setShowAccountLookup] = useState(false);
  const [showCustomerLookup, setShowCustomerLookup] = useState(false);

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
            item.vendor_type === "goods"
              ? "bg-orange-50 text-orange-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.vendor_type === "goods" ? "นิติบุคคล" : "บุคคลธรรมดา"}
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
    const errors = validateForm(vendorCompanySchema, formData);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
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

    setFormData({
      vendor_name: item.vendor_name || "",
      address: item.address || "",
      phone_no: item.phone_no || "",
      email: item.email || "",
      credit_term_days: item.credit_term_days || 0,
      vendor_type: item.vendor_type || "company",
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
    setEditingId(null);
    setShowForm(false);
  };

  // Lookup handlers
  const handleVendorSelect = (vendor: VendorCompany) => {
    setFormData({
      ...formData,
      vendor_name: vendor.vendor_name || "",
      phone_no: vendor.phone_no || "",
      tax_id: vendor.tax_id || "",
      address: vendor.address || "",
    });
    setShowVendorLookup(false);
  };

  const handleAccountSelect = (account: any) => {
    setFormData({
      ...formData,
      account_code: String(account.account_code || ""),
    });
    setShowAccountLookup(false);
  };

  const handleCustomerSelect = (customer: any) => {
    setFormData({
      ...formData,
      customer_ref_id: String(customer.customer_code || ""),
    });
    setShowCustomerLookup(false);
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อเจ้าหนี้, เบอร์โทรศัพท์, เลขประจำตัวผู้เสียภาษี..."
        />
      </div>
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}
    </>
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
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพื้นฐาน
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  ชื่อเจ้าหนี้ / บริษัท
                </label>
                <div className="flex w-full group shadow-sm rounded-xl overflow-hidden">
                  <input
                    type="text"
                    placeholder="ระบุชื่อบริษัท / เจ้าหนี้"
                    value={formData.vendor_name}
                    onChange={(e) =>
                      setFormData({ ...formData, vendor_name: e.target.value })
                    }
                    className="flex-grow h-11 pl-4 border border-gray-200 border-r-0 text-sm focus:ring-0 outline-none transition-all text-gray-700 placeholder-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowVendorLookup(true)}
                    className="bg-orange-500 hover:bg-orange-600 px-5 flex items-center justify-center text-white transition-all active:scale-95 border border-orange-500"
                  >
                    <TbFolder className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <FormInput
                  label="เบอร์โทรศัพท์"
                  placeholder="ระบุเบอร์โทรศัพท์"
                  type="tel"
                  value={formData.phone_no}
                  onChange={(value) =>
                    setFormData({ ...formData, phone_no: String(value) })
                  }
                  required
                  allowDigitsOnly
                  maxLength={10}
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-1.5">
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
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm bg-white shadow-sm"
                >
                  {VENDOR_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ข้อมูลที่อยู่และการติดต่อ */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลที่อยู่และการติดต่อ
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              <div className="md:col-span-2 lg:col-span-2">
                <FormInput
                  label="ที่อยู่"
                  placeholder="ระบุที่อยู่"
                  value={formData.address}
                  onChange={(value) =>
                    setFormData({ ...formData, address: String(value) })
                  }
                />
              </div>

              <div className="md:col-span-1 lg:col-span-1">
                <FormInput
                  label="E-mail"
                  placeholder="example@vendor.com"
                  type="email"
                  value={formData.email}
                  onChange={(value) =>
                    setFormData({ ...formData, email: String(value) })
                  }
                  allowNoThai
                />
              </div>

              <div className="md:col-span-1 lg:col-span-1">
                <FormInput
                  label="เครดิต (วัน)"
                  placeholder="กรอกเครดิต"
                  type="number"
                  value={formData.credit_term_days}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      credit_term_days: Number(value),
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลบัญชีและภาษี
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  รหัสบัญชี
                </label>
                <div className="flex w-full group">
                  <input
                    type="text"
                    placeholder="ระบุรหัสบัญชี"
                    value={formData.account_code}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        account_code: e.target.value,
                      })
                    }
                    className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all bg-gray-50 text-gray-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAccountLookup(true)}
                    className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
                  >
                    <TbFolder className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  รหัสด้านลูกหนี้
                </label>
                <div className="flex w-full group">
                  <input
                    type="text"
                    placeholder="ระบุรหัสลูกหนี้"
                    value={formData.customer_ref_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customer_ref_id: e.target.value,
                      })
                    }
                    className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all bg-gray-50 text-gray-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCustomerLookup(true)}
                    className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
                  >
                    <TbFolder className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <FormInput
                  label="เลขประจำตัวผู้เสียภาษี"
                  placeholder="ระบุเลขผู้เสียภาษี 13 หลัก"
                  value={formData.tax_id}
                  onChange={(value) =>
                    setFormData({ ...formData, tax_id: String(value) })
                  }
                  allowDigitsOnly
                  maxLength={13}
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-1.5">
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
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm bg-white shadow-sm"
                >
                  {PAYMENT_METHOD_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <IsActive
              value={formData.is_active}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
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

      {/* Lookup Modals */}
      <LookupModal
        open={showVendorLookup}
        title="ค้นหาเจ้าหนี้"
        columns={VENDOR_LOOKUP_COLUMNS}
        data={items || []}
        onSelect={handleVendorSelect}
        onClose={() => setShowVendorLookup(false)}
        lazy={false}
        selectOnRowClick={true}
        selectedRowId={editingId}
      />

      <LookupModal
        open={showAccountLookup}
        title="ค้นหารหัสบัญชี"
        columns={ACCOUNT_LOOKUP_COLUMNS}
        data={[]}
        onSelect={handleAccountSelect}
        onClose={() => setShowAccountLookup(false)}
        lazy={true}
        selectOnRowClick={true}
      />

      <LookupModal
        open={showCustomerLookup}
        title="ค้นหารหัสลูกหนี้"
        columns={CUSTOMER_LOOKUP_COLUMNS}
        data={[]}
        onSelect={handleCustomerSelect}
        onClose={() => setShowCustomerLookup(false)}
        lazy={true}
        selectOnRowClick={true}
      />
    </div>
  );
};

export default VendorPage;
