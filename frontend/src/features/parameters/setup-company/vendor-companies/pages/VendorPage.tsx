import { useState, useMemo, useEffect } from "react";
import { TbBuildingStore } from "react-icons/tb";
import { FaStore } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import SearchFilter from "../../../shared/components/SearchFilter";
import { filterItems } from "../../../shared/utils/filterUtils";
import type { ColumnDefinition } from '@/components';
import type { LookupColumn } from "@/components/forms/LookupModal";
import { LookupInput, SectionTitle, DashboardMainTable } from "@/components";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import ActionButtons from "../../../shared/components/ActionButtons";
import NotifySave from "@/components/notifysave/NotifySave";
import { useVendorCompany, useCompanySetup } from "@/regionAPI";
import { useBkBankCompany, useBkBankPaymentType } from "@/regionAPI/bk";
import { useCtmCustomers } from "@/regionAPI/ctm";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type {
  OgVendorCompanyRecord as VendorCompany,
  OgVendorCompanyUpsertPayload as VendorCompanyFormData,
} from "@/regionAPI";
import type { OgMainCompanyRecord } from "@/regionAPI/og/og_main_company/types";

import { vendorCompanySchema } from "../../../../../utils/validation";

const VENDOR_TYPE_OPTIONS = [
  { value: "company", label: "นิติบุคคล" },
  { value: "individual", label: "บุคคลธรรมดา" },
] as const;

// Lookup columns
const COMPANY_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "company_name", label: "ชื่อบริษัท", width: "40%" },
  { key: "tax_id", label: "เลขประจำตัวผู้เสียภาษี", width: "30%" },
  { key: "phone_no", label: "เบอร์โทรศัพท์", width: "30%" },
];

const CUSTOMER_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "customerCode", label: "รหัสลูกค้า", width: "30%" },
  { key: "full_name", label: "ชื่อลูกค้า", width: "70%" },
];

const BANK_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "bank_company_code", label: "รหัสธนาคาร", width: "30%" },
  { key: "bank_company_name", label: "ชื่อธนาคาร", width: "70%" },
];

const defaultFormData: VendorCompanyFormData = {
  prefix_name: "",
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: "",
  vendor_type: "company",
  account_code: "",
  customer_ref_id: "",
  tax_id: "",
  org_type: "head-office",
  branch_no: "",
  default_payment_method: "CASH",
  remark: "",
  is_active: true,
  bank_id: null,
  bank_account_no: "",
  bank_account_name: "",
  bank_branch: "",
  vendor_company_types_id: null,
  typesell: [],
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

  const { data: companies } = useCompanySetup();
  const { data: customers } = useCtmCustomers();
  const { data: banks } = useBkBankCompany();
  const { data: paymentTypes } = useBkBankPaymentType();

  const customerOptions = useMemo(() => {
    return customers.map((c: any) => ({
      ...c,
      full_name: `${c.prefix_name || ''}${c.first_name || ''} ${c.last_name || ''}`
    }));
  }, [customers]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const methods = useForm<any>({
    resolver: zodResolver(vendorCompanySchema) as any,
    defaultValues: defaultFormData,
  });

  const { watch, setValue, reset, handleSubmit: rhfSubmit } = methods;
  const formData = watch();

  // Fake setFormData to minimize diff
  const setFormData = (newData: VendorCompanyFormData) => {
    Object.entries(newData).forEach(([key, val]) => {
      setValue(key as keyof VendorCompanyFormData, val);
    });
  };

  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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
              ? "bg-primary-50 text-primary-700"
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

  const onValidSubmit = async (data: VendorCompanyFormData) => {
    try {
      if (editingId) {
        await updateVendorCompany(editingId, data);
      } else {
        await createVendorCompany(data);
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
      default_payment_method: item.default_payment_method || "CASH",
      remark: item.remark || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
      bank_id: item.bank_id || null,
      bank_account_no: item.bank_account_no || "",
      bank_account_name: item.bank_account_name || "",
      bank_branch: item.bank_branch || "",
      vendor_company_types_id: item.vendor_company_types_id || null,
      typesell: item.typesell || [],
    });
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
    setEditingId(null);
    reset(defaultFormData);
  };

  // Lookup handlers
  const handleCompanySelect = (company: OgMainCompanyRecord) => {
    setFormData({
      ...formData,
      vendor_name: company.company_name || "",
      phone_no: company.phone_number || "",
      tax_id: company.tax_id || "",
      address: company.address_line || "",
      email: company.email || "",
    });
  };

  const handleCustomerSelect = (row: any) => {
    setFormData({
      ...formData,
      customer_ref_id: String(row.id),
    });
  };

  const handleBankSelect = (bank: any) => {
    setFormData({
      ...formData,
      bank_id: bank.id || null,
    });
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
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มข้อมูลเจ้าหนี้ใหม่" />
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

      <FormProvider {...methods}>
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลเจ้าหนี้" : "เพิ่มข้อมูลเจ้าหนี้ใหม่"}
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลพื้นฐาน
            </SectionTitle>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-1.5">
                  คำนำหน้าบริษัท
                </span>
                <select
                  value={formData.prefix_name ?? ""}
                  onChange={(e) => setFormData({ ...formData, prefix_name: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm bg-white shadow-sm"
                >
                  <option value="">-- ไม่ระบุ --</option>
                  <option value="บริษัท">บริษัท</option>
                  <option value="บริษัท มหาชน จำกัด">บริษัท มหาชน จำกัด</option>
                  <option value="ห้างหุ้นส่วนจำกัด">ห้างหุ้นส่วนจำกัด</option>
                  <option value="ห้างหุ้นส่วนสามัญ">ห้างหุ้นส่วนสามัญ</option>
                  <option value="ห้างหุ้นส่วนสามัญนิติบุคคล">ห้างหุ้นส่วนสามัญนิติบุคคล</option>
                  <option value="สมาคม">สมาคม</option>
                  <option value="มูลนิธิ">มูลนิธิ</option>
                </select>
              </div>

              <div>
                <LookupInput
                  label="ชื่อเจ้าหนี้ / บริษัท"
                  placeholder="ระบุชื่อบริษัท / เจ้าหนี้"
                  value={formData.vendor_name || ""}
                  displayValue={formData.vendor_name || ""}
                  onChange={(value) =>
                    setFormData({ ...formData, vendor_name: String(value) })
                  }
                  onSelect={handleCompanySelect}
                  lookupColumns={COMPANY_LOOKUP_COLUMNS}
                  lookupData={companies || []}
                  lookupTitle="ค้นหาบริษัท"
                  selectOnRowClick={true}
                />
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
                  // required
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
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm bg-white shadow-sm"
                >
                  {VENDOR_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  สถานะบริษัท
                </span>
                <div className="flex items-center gap-6 h-11">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="vendor_company_types_id"
                      value="1"
                      checked={formData.vendor_company_types_id === 1}
                      onChange={() => setFormData({ ...formData, vendor_company_types_id: 1 })}
                      className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">เจ้าหนี้</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="vendor_company_types_id"
                      value="2"
                      checked={formData.vendor_company_types_id === 2}
                      onChange={() => setFormData({ ...formData, vendor_company_types_id: 2 })}
                      className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">ไม่ใช่เจ้าหนี้</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* ข้อมูลที่อยู่และการติดต่อ */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลที่อยู่และการติดต่อ
            </SectionTitle>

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
                  type="text"
                  allowDigitsOnly
                  value={formData.credit_term_days || ""}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      credit_term_days: value === "" ? 0 : Number(value),
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลบัญชีและภาษี
            </SectionTitle>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              <div>
                <FormInput
                  label="รหัสบัญชี"
                  placeholder="ระบุรหัสบัญชี"
                  value={formData.account_code || ""}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      account_code: String(value),
                    })
                  }
                />
              </div>

              <div>
                <LookupInput
                  label="รหัสด้านลูกหนี้"
                  placeholder="ระบุรหัสลูกหนี้"
                  value={formData.customer_ref_id || ""}
                  displayValue={formData.customer_ref_id || ""}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      customer_ref_id: String(value),
                    })
                  }
                  onSelect={handleCustomerSelect}
                  lookupColumns={CUSTOMER_LOOKUP_COLUMNS}
                  lookupData={customerOptions}
                  lookupTitle="ค้นหารหัสลูกหนี้"
                  lazy={true}
                  selectOnRowClick={true}
                />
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
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  ประเภทสำนักงาน
                </span>
                <div className="flex items-center gap-6 h-11">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="org_type"
                      value="head-office"
                      checked={formData.org_type === "head-office"}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          org_type: "head-office",
                          branch_no: "",
                        })
                      }
                      className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">สำนักงานใหญ่</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="org_type"
                      value="branch"
                      checked={formData.org_type === "branch"}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          org_type: "branch",
                        })
                      }
                      className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">สาขา</span>
                  </label>
                </div>
              </div>

              {formData.org_type === "branch" && (
                <div>
                  <FormInput
                    label="รหัสสาขา"
                    placeholder="ระบุรหัสสาขา (เช่น 00001)"
                    value={formData.branch_no}
                    onChange={(value) =>
                      setFormData({ ...formData, branch_no: String(value) })
                    }
                    allowDigitsOnly
                    maxLength={5}
                  />
                </div>
              )}

              <div className="md:col-span-2 lg:col-span-4">
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  วิธีการชำระเงินหลัก
                </span>
                <div className="flex flex-wrap items-center gap-6 min-h-[44px]">
                  {paymentTypes?.map((opt) => (
                    <label key={opt.payment_type_code} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="default_payment_method"
                        value={opt.payment_type_code}
                        checked={formData.default_payment_method === opt.payment_type_code}
                        onChange={() =>
                          setFormData({
                            ...formData,
                            default_payment_method: opt.payment_type_code,
                          })
                        }
                        className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{opt.payment_type_name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลธนาคาร
            </SectionTitle>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              <div>
                <LookupInput
                  label="ชื่อธนาคาร"
                  placeholder="ค้นหาชื่อธนาคาร"
                  value={
                    formData.bank_id
                      ? String(
                          banks?.find((b) => b.id === formData.bank_id)
                            ?.bank_company_name || formData.bank_id
                        )
                      : ""
                  }
                  displayValue={
                    formData.bank_id
                      ? String(
                          banks?.find((b) => b.id === formData.bank_id)
                            ?.bank_company_name || formData.bank_id
                        )
                      : ""
                  }
                  onChange={() => {}}
                  onSelect={handleBankSelect}
                  lookupColumns={BANK_LOOKUP_COLUMNS}
                  lookupData={banks || []}
                  lookupTitle="ค้นหาธนาคาร"
                  selectOnRowClick={true}
                />
              </div>

              <div>
                <FormInput
                  label="ชื่อบัญชี"
                  placeholder="ระบุชื่อบัญชี"
                  value={formData.bank_account_name || ""}
                  onChange={(value) =>
                    setFormData({ ...formData, bank_account_name: String(value) })
                  }
                />
              </div>

              <div>
                <FormInput
                  label="เลขที่บัญชี"
                  placeholder="ระบุเลขที่บัญชี"
                  value={formData.bank_account_no || ""}
                  onChange={(value) =>
                    setFormData({ ...formData, bank_account_no: String(value) })
                  }
                  allowDigitsOnly
                />
              </div>

              <div>
                <FormInput
                  label="สาขาธนาคาร"
                  placeholder="ระบุสาขาธนาคาร"
                  value={formData.bank_branch || ""}
                  onChange={(value) =>
                    setFormData({ ...formData, bank_branch: String(value) })
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-6 border-t border-gray-200 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <FormInput
                  label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                  placeholder="ระบุหมายเหตุ..."
                  value={formData.remark}
                  onChange={(value) => setFormData({ ...formData, remark: String(value) })}
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <IsActive
              value={formData.is_active}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            formData={formData}
            onBeforeSubmit={async () => {
              const isValid = await methods.trigger();
              if (!isValid) {
                const errors = methods.formState.errors;
                const firstError = Object.values(errors).find((err: any) => err?.message)?.message as string;
                await Alert.warning(
                  "ข้อมูลไม่ครบถ้วน",
                  firstError || "กรุณาตรวจสอบข้อมูลที่กรอกให้ถูกต้อง"
                );
              }
              return isValid;
            }}
            onSubmit={() => rhfSubmit((data: any) => onValidSubmit(data as VendorCompanyFormData))()}
          />
        </FormSection>
      </FormProvider>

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
