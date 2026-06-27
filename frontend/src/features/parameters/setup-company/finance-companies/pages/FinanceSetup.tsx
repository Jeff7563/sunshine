import { SectionTitle, BodyText } from '@/components';
// cspell:disable
import { useEffect, useMemo, useState } from "react";
import { TbX, TbBuildingBank, TbFolder } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import ActionButtons from "../../../shared/components/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import { filterItems } from "../../../shared/utils/filterUtils";
import LookupModal from "@/components/forms/LookupModal";
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import { financeCompanySchema, validateForm } from "@/utils/validation";
import {
  useFinanceCompanySetup,
  useCompanySetup,
  useVendorCompany,
  type OgSetupFinanceCompanyRecord,
  type OgSetupFinanceCompanyUpsertPayload,
  type OgMainCompanyRecord,
  type OgMainCompanyUpsertPayload,
  type OgVendorCompanyRecord,
} from "@/regionAPI";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import IsActive from "@/features/parameters/shared/components/IsActive";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: OgSetupFinanceCompanyUpsertPayload = {
  company_code: "",
  prefix_name: "",
  company_name: "",
  address_line1: "",
  address_line2: "",
  phone: "",
  email: "",
  commition_rate: "",
  debtor_account_code: "",
  tax_id: "",
  type_company: "HQ",
  branch_no: "",
  fix_term_years_actual: undefined,
  fix_term_years: undefined,
};

const FinanceSetup = () => {
  const {
    data: items,
    loading,
    error,
    createFinanceCompanySetup,
    updateFinanceCompanySetup,
    deleteFinanceCompanySetup,
  } = useFinanceCompanySetup();

  const { data: companyList, createCompanySetup } = useCompanySetup();
  const { data: vendorList } = useVendorCompany();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<OgSetupFinanceCompanyUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showDebtorLookup, setShowDebtorLookup] = useState(false);
  const [debtorDisplayValue, setDebtorDisplayValue] = useState("");

  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState<OgMainCompanyUpsertPayload>({
    license_key: "",
    company_name: "",
    address_line: "",
    phone_number: "",
    tax_id: "",
    email: "",
    is_active: true,
  });

  const handleCompanySubmit = async () => {
    if (!companyForm.license_key || !companyForm.company_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสบริษัทและชื่อบริษัท");
      return;
    }
    try {
      await createCompanySetup(companyForm);
      Alert.success(
        "สำเร็จ",
        `เพิ่มบริษัท "${companyForm.company_name}" เรียบร้อยแล้ว`,
      );
      setFormData((prev) => ({
        ...prev,
        company_code: companyForm.license_key,
        company_name: companyForm.company_name,
      }));
      setIsCompanyModalOpen(false);
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลบริษัทได้");
    }
  };

  const debtorLookupColumns = [
    { key: "account_code", label: "รหัสบัญชี", width: "30%" },
    { key: "vendor_name", label: "ชื่อบัญชี", width: "50%" },
    { key: "vendor_type", label: "ประเภท", width: "20%" },
  ];

  const companyCodeLookupColumns = [
    { key: "license_key", label: "รหัสบริษัท", width: "40%" },
    { key: "company_name", label: "ชื่อบริษัท", width: "60%" },
  ];

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "company_code",
          "company_name",
          "phone",
          "email",
          "tax_id",
        ],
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

  const columns: ColumnDefinition<OgSetupFinanceCompanyRecord>[] = [
    { header: "รหัสบริษัท", key: "company_code", width: "14%" },
    { header: "ชื่อบริษัท", key: "company_name", width: "22%" },
    {
      header: "โทรศัพท์",
      key: "phone",
      width: "12%",
      render: (item) => item.phone || "-",
    },
    {
      header: "อีเมล",
      key: "email",
      width: "18%",
      render: (item) => item.email || "-",
    },
    {
      header: "ประเภท",
      key: "type_company",
      width: "12%",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.type_company === "HQ" ? "bg-primary-50 text-primary-700" : "bg-blue-50 text-blue-700"}`}
        >
          {item.type_company === "HQ" ? "สำนักงานใหญ่" : "สาขา"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          {...(item.id !== undefined
            ? { onDelete: () => handleDelete(item.id!) }
            : {})}
        />
      ),
    },
  ];

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setDebtorDisplayValue("");
  };

  const handleSubmit = async () => {
    const validationErrors = validateForm(financeCompanySchema, {
      financeCode: formData.company_code,
      financeName: formData.company_name,
      address1: formData.address_line1,
      address2: formData.address_line2,
      phone: formData.phone,
      email: formData.email,
      financeCommission:
        formData.commition_rate && !Number.isNaN(Number(formData.commition_rate))
          ? Number(formData.commition_rate)
          : undefined,
      compulsoryInsuranceCommission: undefined,
      salesStaffCommission: undefined,
      compulsoryInsuranceSalesStaffCommission: undefined,
      debtorAccountCode: formData.debtor_account_code,
      taxId: formData.tax_id,
      organizationType: formData.type_company === "BRANCH" ? "branch" : "head-office",
      branch: formData.branch_no,
      commissionCalculationMethod:
        formData.fix_term_years_actual !== undefined ? "installment-years" : "fix-years",
      fixYears: formData.fix_term_years,
      isActive: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0];
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        firstError || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return;
    }

    setIsSaving(true);
    try {
      if (editingId !== null) {
        await updateFinanceCompanySetup(editingId, formData);
      } else {
        await createFinanceCompanySetup(formData);
      }

      await Alert.success(
        editingId !== null ? "อัปเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัปเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );
      resetForm();
    } catch (err) {
      console.error("Error saving finance company setup:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลบริษัทไฟแนนซ์ได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: OgSetupFinanceCompanyRecord) => {
    setEditingId(item.id ?? null);

    const debtorAccount = vendorList.find(
      (v) => v.account_code === item.debtor_account_code,
    );
    setDebtorDisplayValue(
      debtorAccount
        ? `${debtorAccount.account_code} - ${debtorAccount.vendor_name}`
        : item.debtor_account_code || "",
    );

    setFormData({
      company_code: item.company_code,
      prefix_name: item.prefix_name ?? "",
      company_name: item.company_name,
      address_line1: item.address_line1,
      address_line2: item.address_line2,
      phone: item.phone,
      email: item.email,
      commition_rate: item.commition_rate,
      debtor_account_code: item.debtor_account_code,
      tax_id: item.tax_id,
      type_company: item.type_company,
      branch_no: item.branch_no,
      fix_term_years_actual: item.fix_term_years_actual,
      fix_term_years: item.fix_term_years,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDebtorAccountSelect = (item: OgVendorCompanyRecord) => {
    setFormData({ ...formData, debtor_account_code: item.account_code });
    setDebtorDisplayValue(`${item.account_code} - ${item.vendor_name}`);
    setShowDebtorLookup(false);
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ข้อมูลจะถูกซ่อนจากรายการ",
    );
    if (!result.isConfirmed) return;

    try {
      await deleteFinanceCompanySetup(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting finance company setup:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลบริษัทไฟแนนซ์ได้",
      );
    }
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหา รหัสบริษัท, ชื่อบริษัท, โทรศัพท์, อีเมล..."
        />
      </div>
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มข้อมูลใหม่" />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ข้อมูลบริษัทไฟแนนซ์"
        subtitle="Setup Finance Companies - จัดการข้อมูลบริษัทไฟแนนซ์"
        icon={TbBuildingBank}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลบริษัทไฟแนนซ์"
            : "เพิ่มข้อมูลบริษัทไฟแนนซ์"
        }
        className="transition-all"
      >
        <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลพื้นฐานบริษัท
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InlineCreateSelect
                label="รหัสบริษัท"
                placeholder="เช่น FIN001"
                value={formData.company_code}
                options={(companyList || []).map((item) => ({
                  value: item.license_key,
                  label: `${item.license_key} - ${item.company_name}`,
                }))}
                onChange={(value) => {
                  const code = String(value || "");
                  const selectedItem = companyList?.find((i) => i.license_key === code);
                  setFormData({
                    ...formData,
                    company_code: code,
                    company_name: selectedItem ? selectedItem.company_name : formData.company_name,
                  });
                }}
                onTriggerCreate={(searchTerm) => {
                  setCompanyForm({
                    license_key: searchTerm,
                    company_name: "",
                    address_line: "",
                    phone_number: "",
                    tax_id: "",
                    email: "",
                    is_active: true,
                  });
                  setIsCompanyModalOpen(true);
                }}
                required
              />
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">คำนำหน้าบริษัท</span>
                <select
                  value={formData.prefix_name ?? ""}
                  onChange={(e) => setFormData({ ...formData, prefix_name: e.target.value })}
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 outline-none transition-all text-sm bg-white"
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
              <FormInput
                label="ชื่อบริษัท"
                placeholder="ระบุชื่อบริษัท"
                value={formData.company_name}
                onChange={(value) =>
                  setFormData({ ...formData, company_name: String(value) })
                }
                required
              />
              <FormInput
                label="เลขภาษี"
                placeholder="ระบุเลขภาษี"
                value={formData.tax_id ?? ""}
                onChange={(value) =>
                  setFormData({ ...formData, tax_id: String(value) })
                }
              />
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">ประเภทบริษัท</span>
                <select
                  value={formData.type_company}
                  onChange={(e) =>
                    setFormData({ ...formData, type_company: e.target.value })
                  }
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500  outline-none transition-all text-sm bg-white"
                >
                  <option value="HQ">สำนักงานใหญ่</option>
                  <option value="BRANCH">สาขา</option>
                </select>
              </div>
              {formData.type_company === "BRANCH" && (
                <FormInput
                  label="เลขที่สาขา"
                  placeholder="ระบุเลขที่สาขา"
                  value={formData.branch_no ?? ""}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      branch_no: String(value),
                    })
                  }
                />
              )}
              <FormInput
                label="อัตราคอมมิชชั่น"
                placeholder="เช่น 10%"
                value={formData.commition_rate ?? ""}
                onChange={(value) =>
                  setFormData({ ...formData, commition_rate: String(value) })
                }
              />
            </div>
          </div>

          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลที่อยู่และการติดต่อ
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormInput
                label="ที่อยู่บรรทัดที่ 1"
                placeholder="ระบุที่อยู่บรรทัดที่ 1"
                value={formData.address_line1}
                onChange={(value) =>
                  setFormData({ ...formData, address_line1: String(value) })
                }
                required
              />
              <FormInput
                label="ที่อยู่บรรทัดที่ 2"
                placeholder="ระบุที่อยู่บรรทัดที่ 2"
                value={formData.address_line2 ?? ""}
                onChange={(value) =>
                  setFormData({ ...formData, address_line2: String(value) })
                }
              />
              <FormInput
                label="เบอร์โทรศัพท์"
                placeholder="ระบุเบอร์โทรศัพท์"
                value={formData.phone}
                onChange={(value) =>
                  setFormData({ ...formData, phone: String(value) })
                }
                allowDigitsOnly
                maxLength={10}
                required
              />
              <FormInput
                label="อีเมล"
                placeholder="example@company.com"
                type="email"
                value={formData.email}
                onChange={(value) =>
                  setFormData({ ...formData, email: String(value) })
                }
                allowNoThai
                required
              />
            </div>
          </div>

          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลบัญชีและอายุสัญญา
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <BodyText as="label" className="block text-sm font-medium text-gray-600 leading-tight">
                  รหัสบัญชีลูกหนี้
                </BodyText>
                <div className="flex w-full group">
                  <input
                    type="text"
                    placeholder="เลือกบัญชีลูกหนี้"
                    value={debtorDisplayValue}
                    readOnly
                    className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all bg-gray-50 text-gray-700 cursor-default"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDebtorLookup(true)}
                    className="bg-primary-500 hover:bg-primary-600 px-5 flex items-center justify-center text-primary-text rounded-r-xl transition-all active:scale-95 border border-primary-500"
                  >
                    <TbFolder className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <FormInput
                label="อายุสัญญาจริง"
                type="number"
                placeholder="เช่น 12"
                value={formData.fix_term_years_actual ?? ""}
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    fix_term_years_actual:
                      value === "" ? undefined : Number(value),
                  })
                }
              />
              <FormInput
                label="อายุสัญญา"
                type="number"
                placeholder="เช่น 24"
                value={formData.fix_term_years ?? ""}
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    fix_term_years: value === "" ? undefined : Number(value),
                  })
                }
              />
            </div>
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
            formData={formData}
          />
        </FormSection>
      

      <DashboardMainTable
        title="รายการบริษัทไฟแนนซ์"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={paginatedItems}
        loading={loading}
        error={error}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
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

      <LookupModal
        open={showDebtorLookup}
        title="ค้นหาบัญชีลูกหนี้"
        columns={debtorLookupColumns}
        data={vendorList}
        onSelect={handleDebtorAccountSelect}
        onClose={() => setShowDebtorLookup(false)}
        lazy={false}
        selectOnRowClick={true}
      />

      {isCompanyModalOpen && (
        <ModalFrame
          title="เพิ่มบริษัทใหม่"
          maxWidth="md"
          onClose={() => setIsCompanyModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="รหัสบริษัท"
              placeholder="เช่น FIN001"
              value={companyForm.license_key}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, license_key: v as string }))
              }
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="กรอกชื่อบริษัท"
              value={companyForm.company_name}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, company_name: v as string }))
              }
              required
            />
            <FormInput
              label="ที่อยู่"
              placeholder="กรอกที่อยู่"
              value={companyForm.address_line}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, address_line: v as string }))
              }
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="กรอกเบอร์โทรศัพท์"
              value={companyForm.phone_number}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, phone_number: v as string }))
              }
              allowDigitsOnly
            />
            <FormInput
              label="อีเมล"
              placeholder="กรอกอีเมล"
              value={companyForm.email}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, email: v as string }))
              }
            />
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="กรอกเลขประจำตัวผู้เสียภาษี"
              value={companyForm.tax_id}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, tax_id: v as string }))
              }
              allowDigitsOnly
            />
            <div className="space-y-4 w-full max-w-[420px] mx-auto">
              <IsActive
                value={companyForm.is_active}
                onChange={(v) =>
                  setCompanyForm((prev) => ({ ...prev, is_active: v }))
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsCompanyModalOpen(false)}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleCompanySubmit}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default FinanceSetup;
// cspell:enable
