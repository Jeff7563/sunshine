// cspell:disable
import { useEffect, useMemo, useRef, useState } from "react";
import { TbX, TbBuildingBank, TbFolder } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import ActionButtons from "../../../shared/components/ActionButtons";
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import { filterItems } from "../../../shared/utils/filterUtils";
import LookupModal from "@/components/forms/LookupModal";
import { financeCompanySchema, validateForm } from "@/utils/validation";
import {
  useFinanceCompanySetup,
  useCompanySetup,
  useVendorCompany,
  type OgSetupFinanceCompanyRecord,
  type OgSetupFinanceCompanyUpsertPayload,
  type OgSetupCompanyRecord,
  type OgVendorCompanyRecord,
} from "@/regionAPI";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: OgSetupFinanceCompanyUpsertPayload = {
  company_code: "",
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

  const { data: companyList } = useCompanySetup();
  const { data: vendorList } = useVendorCompany();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<OgSetupFinanceCompanyUpsertPayload>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);
  const [showDebtorLookup, setShowDebtorLookup] = useState(false);
  const [debtorDisplayValue, setDebtorDisplayValue] = useState("");
  const [showCompanyCodeLookup, setShowCompanyCodeLookup] = useState(false);
  const [companyCodeDisplayValue, setCompanyCodeDisplayValue] = useState("");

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
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.type_company === "HQ" ? "bg-orange-50 text-orange-700" : "bg-blue-50 text-blue-700"}`}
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
    setShowForm(false);
    setDebtorDisplayValue("");
    setCompanyCodeDisplayValue("");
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

    const companyCode = companyList.find(
      (c) => c.license_key === item.company_code,
    );
    setCompanyCodeDisplayValue(
      companyCode
        ? `${companyCode.license_key} - ${companyCode.company_name}`
        : item.company_code,
    );

    setFormData({
      company_code: item.company_code,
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
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDebtorAccountSelect = (item: OgVendorCompanyRecord) => {
    setFormData({ ...formData, debtor_account_code: item.account_code });
    setDebtorDisplayValue(`${item.account_code} - ${item.vendor_name}`);
    setShowDebtorLookup(false);
  };

  const handleCompanyCodeSelect = (item: OgSetupCompanyRecord) => {
    setFormData({
      ...formData,
      company_code: item.license_key,
      company_name: item.company_name,
    });
    setCompanyCodeDisplayValue(`${item.license_key} - ${item.company_name}`);
    setShowCompanyCodeLookup(false);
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
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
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

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          ref={formSectionRef}
          title={
            editingId !== null
              ? "แก้ไขข้อมูลบริษัทไฟแนนซ์"
              : "เพิ่มข้อมูลบริษัทไฟแนนซ์"
          }
          className="transition-all"
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพื้นฐานบริษัท
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700 leading-tight">
                  รหัสบริษัท <span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="flex w-full group">
                  <input
                    type="text"
                    placeholder="เช่น FIN001"
                    value={companyCodeDisplayValue}
                    readOnly
                    className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all bg-gray-50 text-gray-700 cursor-default"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCompanyCodeLookup(true)}
                    className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
                  >
                    <TbFolder className="w-4 h-4" />
                  </button>
                </div>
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
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orange-500  outline-none transition-all text-sm bg-white"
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลที่อยู่และการติดต่อ
            </h3>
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลบัญชีและอายุสัญญา
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700 leading-tight">
                  รหัสบัญชีลูกหนี้
                </label>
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
                    className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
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

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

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

      <LookupModal
        open={showCompanyCodeLookup}
        title="ค้นหารหัสบริษัท"
        columns={companyCodeLookupColumns}
        data={companyList}
        onSelect={handleCompanyCodeSelect}
        onClose={() => setShowCompanyCodeLookup(false)}
        lazy={false}
        selectOnRowClick={true}
      />
    </div>
  );
};

export default FinanceSetup;
// cspell:enable
