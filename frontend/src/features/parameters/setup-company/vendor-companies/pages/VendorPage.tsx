import { useState, useMemo, useEffect } from "react";
import { useOgVendorCompanyTypes } from "@/regionAPI/og/og_vendor_company_types/queries";
import { useOgOrgTypes } from "@/regionAPI/og/og_org_types";
import { useOgVendorPaymentTypes } from "@/regionAPI/og/og_vendor_payment_types";
import { useOgVendorTypes } from "@/regionAPI/og/og_vendor_types";
import { TbBuildingStore } from "react-icons/tb";
import { FaStore } from "react-icons/fa6";
import { Alert } from '@/utils/alerts/sweetalert';
import SearchFilter from "@/components/setup/SearchFilter";
import { usePagination } from "@/components/pagination";
import type { ColumnDefinition } from '@/components';
import type { LookupColumn } from "@/components/forms/LookupModal";
import { LookupInput, SectionTitle, DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from "@/components/notifysave/NotifySave";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useOgPrefixesCompany } from "@/regionAPI";
import { useVendorCompanyPage } from "@/regionAPI/og/og_vendor_company/controller";
import { useBkBankCompany } from "@/regionAPI/bk";
import { useCtmCustomers } from "@/regionAPI/ctm";
import type {
  OgVendorCompanyRecord as VendorCompany,
  OgVendorCompanyUpsertPayload as VendorCompanyFormData,
} from "@/regionAPI";

import { vendorCompanySchema } from '@/regionAPI/og/og_vendor_company/schemas';


// Lookup columns

const CUSTOMER_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "customerCode", label: "รหัสลูกค้า", width: "30%" },
  { key: "full_name", label: "ชื่อลูกค้า", width: "70%" },
];

const BANK_LOOKUP_COLUMNS: LookupColumn[] = [
  { key: "bank_company_code", label: "รหัสธนาคาร", width: "30%" },
  { key: "bank_company_name", label: "ชื่อธนาคาร", width: "70%" },
];

const defaultFormData: VendorCompanyFormData = {
  prefix_id: undefined,
  vendor_name: "",
  address: "",
  phone_no: "",
  email: "",
  credit_term_days: undefined,
  vendor_type: "",
  account_code: "",
  customer_ref_id: undefined,
  tax_id: "",
  org_type: "",
  branch_no: "",
  default_payment_method: "",
  remark: "",
  is_active: true,
  bank_id: undefined,
  bank_account_no: "",
  bank_account_name: "",
  bank_branch: "",
  og_vendor_company_types_ids: [],
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const VendorPage = () => {
  const {
    items,
    loading,
    error,
    editingId,
    saveVendor,
    handleDeleteVendor,
    filterVendors,
    startEdit,
    resetEditing,
  } = useVendorCompanyPage();

  const { data: prefixes } = useOgPrefixesCompany();
  const prefixOptions = useMemo(
    () =>
      (prefixes || [])
        .filter((p) => p.og_prefixes_company_id != null)
        .map((p) => ({ value: p.og_prefixes_company_id as number, label: `${p.code_prefix} - ${p.prefix_name}` })),
    [prefixes]
  );
  const { data: customers } = useCtmCustomers();
  const { data: banks } = useBkBankCompany();
  const { data: vendorCompanyTypes } = useOgVendorCompanyTypes();
  const { data: orgTypes } = useOgOrgTypes();
  const { data: paymentTypes } = useOgVendorPaymentTypes();
  const { data: vendorTypes } = useOgVendorTypes();

  const customerOptions = useMemo(() => {
    return customers.map((c: any) => ({
      ...c,
      // backend ส่ง camelCase (namePrefix/firstName/lastName) ไม่ใช่ snake_case
      customer_code: c.customerCode,
      full_name: `${c.namePrefix || ''} ${c.firstName || ''} ${c.lastName || ''}`.trim()
    }));
  }, [customers]);

  const methods = useForm<any>({
    resolver: zodResolver(vendorCompanySchema) as any,
    defaultValues: defaultFormData,
  });

  const { watch, setValue, reset, handleSubmit: rhfSubmit } = methods;
  const formValues = watch();

  // กำหนดค่าเริ่มต้นของฟอร์ม (Default values) ตาม lookup data ที่ดึงมาจาก DB จริงๆ
  useEffect(() => {
    if (!editingId) {
      const updates: Partial<VendorCompanyFormData> = {};
      
      // ใส่ default ให้เฉพาะตอนที่ยังว่างเท่านั้น — ห้ามเทียบกับ code ตายตัว
      // (ของเดิมเช็ค org_type === 'head-office' / payment === 'CASH' ด้วย ทำให้
      // ค่าที่ผู้ใช้เลือกเองโดนเขียนทับ เพราะแยกไม่ออกว่าเป็น default หรือคนเลือก)
      // ตัวแรกที่ DB ส่งมาคือ default — ลำดับให้ DB เป็นคนกำหนด ไม่ใช่ frontend เดาเอง
      const defaultVendorType = vendorTypes?.[0];
      if (!formValues.vendor_type && defaultVendorType) {
        updates.vendor_type = defaultVendorType.code;
      }

      const defaultOrgType = orgTypes?.[0];
      if (!formValues.org_type && defaultOrgType) {
        updates.org_type = defaultOrgType.code;
      }

      const defaultPaymentType = paymentTypes?.[0];
      if (!formValues.default_payment_method && defaultPaymentType) {
        updates.default_payment_method = defaultPaymentType.code;
      }
      
      if (Object.keys(updates).length > 0) {
        patchForm(updates);
      }
    }
  }, [vendorTypes, orgTypes, paymentTypes, editingId, formValues.vendor_type, formValues.org_type, formValues.default_payment_method]);

  // เช็คว่าประเภทองค์กรที่เลือกคือประเภท "สาขา" หรือไม่ โดยดูจาก DB จริง
  const isBranchSelected = useMemo(() => {
    const selectedOrg = orgTypes?.find((t: any) => t.code === formValues.org_type);
    return selectedOrg 
      ? (selectedOrg.code?.toLowerCase() === 'branch' || selectedOrg.name?.includes('สาขา'))
      : false;
  }, [formValues.org_type, orgTypes]);

  // ข้อมูลที่โชว์ใน modal ยืนยัน — ต้องเป็นชื่อที่คนอ่านรู้เรื่อง ไม่ใช่ id ดิบ
  // (modal เป็น shared component ไม่รู้จัก lookup table ของหน้านี้ ต้องแปลงมาให้)
  const confirmData = useMemo(() => {
    const {
      og_vendor_company_types_ids,
      prefix_id,
      bank_id,
      customer_ref_id,
      vendor_type,
      org_type,
      default_payment_method,
      ...rest
    } = formValues;

    // lookup พวกนี้เก็บเป็น code ไม่ใช่ชื่อ — ต้องหาชื่อมาโชว์
    const nameOfCode = (list: any[] | undefined, code: unknown) =>
      list?.find((t: any) => t.code === code)?.name ?? (code ?? '');

    const statusNames = (og_vendor_company_types_ids ?? [])
      .map((id: number) => vendorCompanyTypes?.find((t: any) => t.id === id)?.name)
      .filter(Boolean)
      .join(', ');

    const prefix = prefixes?.find(
      (p: any) => p.og_prefixes_company_id === prefix_id,
    );
    const bank = banks?.find(
      (b: any) => (b.bk_bank_company_id ?? b.id) === bank_id,
    );

    return {
      ...rest,
      prefix_id: prefix ? `${prefix.code_prefix} - ${prefix.prefix_name}` : '',
      og_vendor_company_types_ids: statusNames,
      bank_id: bank ? bank.bank_company_name : '',
      customer_ref_id: customer_ref_id ?? '',
      vendor_type: nameOfCode(vendorTypes, vendor_type),
      org_type: nameOfCode(orgTypes, org_type),
      default_payment_method: nameOfCode(paymentTypes, default_payment_method),
    };
  }, [
    formValues,
    vendorCompanyTypes,
    prefixes,
    banks,
    vendorTypes,
    orgTypes,
    paymentTypes,
  ]);

  // อัปเดตหลาย field เข้า react-hook-form พร้อมกัน (ใช้ตอน select/edit ที่เซ็ตหลายค่าทีเดียว)
  const patchForm = (values: Partial<VendorCompanyFormData>) => {
    Object.entries(values).forEach(([key, val]) => {
      setValue(key as keyof VendorCompanyFormData, val);
    });
  };

  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () => filterVendors(searchTerm) as VendorCompany[],
    [filterVendors, searchTerm, items],
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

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
      render: (item: VendorCompany) => {
        const typeObj = vendorTypes?.find((vt: any) => vt.code === item.vendor_type);
        const displayName = typeObj ? typeObj.name : item.vendor_type;
        const isCompany = item.vendor_type === "company" || displayName?.includes("นิติบุคคล");
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isCompany
                ? "bg-primary-50 text-primary-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {displayName}
          </span>
        );
      },
    },
    {
      header: "สถานะบริษัท",
      key: "og_vendor_company_types_ids",
      width: "12%",
      render: (item: VendorCompany) => {
        const ids = item.og_vendor_company_types_ids ?? [];
        if (ids.length === 0) return "-";
        // vendor เป็นได้หลายสถานะ จึงโชว์เป็นป้ายหลายอัน
        return (
          <div className="flex flex-wrap gap-1">
            {ids.map((id) => {
              const t = vendorCompanyTypes?.find((x: any) => x.id === id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700"
                >
                  {t ? t.name : id}
                </span>
              );
            })}
          </div>
        );
      },
    },
    {
      header: "ที่อยู่",
      key: "address",
      width: "18%",
      render: (item: VendorCompany) => item.address || "-",
    },
    {
      header: "เครดิต (วัน)",
      key: "credit_term_days",
      align: "center",
      width: "8%",
      render: (item: VendorCompany) => item.credit_term_days ?? 0,
    },
    {
      header: "ชื่อธนาคาร",
      key: "bank_id",
      width: "12%",
      render: (item: VendorCompany) => {
        const bank = banks?.find(
          (b: any) => (b.bk_bank_company_id ?? b.id) === item.bank_id,
        );
        return bank ? bank.bank_company_name : "-";
      },
    },
    {
      header: "ชื่อบัญชี",
      key: "bank_account_name",
      width: "12%",
      render: (item: VendorCompany) => item.bank_account_name || "-",
    },
    {
      header: "เลขที่บัญชี",
      key: "bank_account_no",
      width: "12%",
      render: (item: VendorCompany) => item.bank_account_no || "-",
    },
    {
      header: "สาขาธนาคาร",
      key: "bank_branch",
      width: "12%",
      render: (item: VendorCompany) => item.bank_branch || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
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
      await saveVendor(data, editingId);
      resetForm();
    } catch (err) {
      console.error("Submit error:", err);
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลผู้ขายได้");
    }
  };

  const handleEdit = (item: VendorCompany) => {
    const editValues = startEdit(item);
    patchForm(editValues);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    await handleDeleteVendor(id);
  };

  const resetForm = () => {
    resetEditing();
    reset(defaultFormData);
  };

  // Lookup handlers
  const handleCustomerSelect = (row: any) => {
    patchForm({ customer_ref_id: Number(row.id) });
  };

  const handleBankSelect = (bank: any) => {
    patchForm({ bank_id: bank.bk_bank_company_id ?? bank.id ?? null });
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
              <FormInput
                type="select"
                label="รหัสคำนำหน้าบริษัท"
                placeholder="เลือกคำนำหน้าบริษัท"
                options={prefixOptions}
                value={formValues.prefix_id?.toString() || ""}
                onChange={(v) => patchForm({ ...formValues, prefix_id: v ? Number(v) : undefined })}
              />

              <div>
                <FormInput
                  label="ชื่อเจ้าหนี้ / บริษัท"
                  placeholder="ระบุชื่อบริษัท / เจ้าหนี้"
                  value={formValues.vendor_name || ""}
                  onChange={(value) => setValue("vendor_name", String(value))}
                />
              </div>

              <div>
                <FormInput
                  label="เบอร์โทรศัพท์"
                  placeholder="ระบุเบอร์โทรศัพท์"
                  type="tel"
                  value={formValues.phone_no}
                  onChange={(value) =>
                    patchForm({ ...formValues, phone_no: String(value) })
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
                  value={formValues.vendor_type}
                  onChange={(e) =>
                    patchForm({
                      ...formValues,
                      vendor_type: e.target.value as any,
                    })
                  }
                  className="w-full h-11 px-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm bg-white shadow-sm"
                >
                  {vendorTypes.map((opt: any) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  สถานะบริษัท
                </span>
                {/* เป็นได้หลายสถานะพร้อมกัน (เจ้าหนี้ + ไม่เจ้าหนี้) จึงเป็น checkbox ไม่ใช่ radio */}
                <div className="flex items-center gap-6 h-11">
                  {vendorCompanyTypes.map((t) => {
                    const selected: number[] = formValues.og_vendor_company_types_ids ?? [];
                    const isChecked = selected.includes(t.id);
                    return (
                      <label key={t.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          value={t.id}
                          checked={isChecked}
                          onChange={() =>
                            patchForm({
                              ...formValues,
                              og_vendor_company_types_ids: isChecked
                                ? selected.filter((id) => id !== t.id)
                                : [...selected, t.id],
                            })
                          }
                          className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-gray-700">{t.name}</span>
                      </label>
                    );
                  })}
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
                  value={formValues.address}
                  onChange={(value) =>
                    patchForm({ ...formValues, address: String(value) })
                  }
                />
              </div>

              <div className="md:col-span-1 lg:col-span-1">
                <FormInput
                  label="E-mail"
                  placeholder="example@vendor.com"
                  type="email"
                  value={formValues.email}
                  onChange={(value) =>
                    patchForm({ ...formValues, email: String(value) })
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
                  value={formValues.credit_term_days || ""}
                  onChange={(value) =>
                    patchForm({
                      ...formValues,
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
                  value={formValues.account_code || ""}
                  onChange={(value) =>
                    patchForm({
                      ...formValues,
                      account_code: String(value),
                    })
                  }
                />
              </div>

              <div>
                <LookupInput
                  label="รหัสด้านลูกหนี้"
                  placeholder="ระบุรหัสลูกหนี้"
                  value={formValues.customer_ref_id || ""}
                  displayValue={formValues.customer_ref_id || ""}
                  onChange={(value) =>
                    patchForm({
                      ...formValues,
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
                  value={formValues.tax_id}
                  onChange={(value) =>
                    patchForm({ ...formValues, tax_id: String(value) })
                  }
                  allowDigitsOnly
                  maxLength={13}
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-2">
                  ประเภทองค์กร
                </span>
                <div className="flex items-center gap-6 h-11">
                  {orgTypes.map((t) => (
                    <label key={t.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="org_type"
                        value={t.code}
                        checked={formValues.org_type === t.code}
                        onChange={() => {
                          const isSelectedOrgBranch = t.code?.toLowerCase() === 'branch' || t.name?.includes('สาขา');
                          patchForm({
                            ...formValues,
                            org_type: t.code,
                            branch_no: !isSelectedOrgBranch ? "" : formValues.branch_no,
                          });
                        }}
                        className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{t.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {isBranchSelected && (
                <div>
                  <FormInput
                    label="รหัสสาขา"
                    placeholder="ระบุรหัสสาขา (เช่น 00001)"
                    value={formValues.branch_no}
                    onChange={(value) =>
                      patchForm({ ...formValues, branch_no: String(value) })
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
                    <label key={opt.code} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="default_payment_method"
                        value={opt.code}
                        checked={formValues.default_payment_method === opt.code}
                        onChange={() =>
                          patchForm({
                            ...formValues,
                            default_payment_method: opt.code,
                          })
                        }
                        className="w-4 h-4 rounded-full border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{opt.name}</span>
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
                    formValues.bank_id
                      ? String(
                          banks?.find((b) => b.bk_bank_company_id === formValues.bank_id)
                            ?.bank_company_name || formValues.bank_id
                        )
                      : ""
                  }
                  displayValue={
                    formValues.bank_id
                      ? String(
                          banks?.find((b) => b.bk_bank_company_id === formValues.bank_id)
                            ?.bank_company_name || formValues.bank_id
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
                  value={formValues.bank_account_name || ""}
                  onChange={(value) =>
                    patchForm({ ...formValues, bank_account_name: String(value) })
                  }
                />
              </div>

              <div>
                <FormInput
                  label="เลขที่บัญชี"
                  placeholder="ระบุเลขที่บัญชี"
                  value={formValues.bank_account_no || ""}
                  onChange={(value) =>
                    patchForm({ ...formValues, bank_account_no: String(value) })
                  }
                  allowDigitsOnly
                />
              </div>

              <div>
                <FormInput
                  label="สาขาธนาคาร"
                  placeholder="ระบุสาขาธนาคาร"
                  value={formValues.bank_branch || ""}
                  onChange={(value) =>
                    patchForm({ ...formValues, bank_branch: String(value) })
                  }
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <FormInput
                  label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                  placeholder="ระบุหมายเหตุ..."
                  value={formValues.remark}
                  onChange={(value) => patchForm({ ...formValues, remark: String(value) })}
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <IsActive
              value={formValues.is_active}
              onChange={(v) => patchForm({ ...formValues, is_active: v })}
            />
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            formData={confirmData}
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
        data={pagination.pagedItems}
        loading={loading}
        headerActions={headerActions}
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />

    </div>
  );
};

export default VendorPage;
