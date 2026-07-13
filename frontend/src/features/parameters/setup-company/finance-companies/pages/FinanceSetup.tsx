import { OgMainCompanyUpsertPayload } from '@/regionAPI/og/og_main_company/types';
import { SectionTitle, BodyText } from '@/components';
// cspell:disable
import { useMemo, useState, useEffect } from "react";
import { TbBuildingBank, TbFolder } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import { Alert } from '@/utils/alerts/sweetalert';

import DashboardMainTable from "@/components/data-display/DashboardMainTable";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import LookupModal from "@/components/forms/LookupModal";
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import {
  useCompanySetup,
  useOgPrefixesCompany,
} from "@/regionAPI";
import { useOgOrgTypes } from "@/regionAPI/og/og_org_types";
import {
  useFinanceCompanyPage,
} from '@/regionAPI/og/og_setup_finance_company/useFinanceCompanyPage';
import { useVendorCompany } from "@/regionAPI/og/og_vendor_company/hook";
import type {
  OgSetupFinanceCompanyRecord,
} from "@/regionAPI";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const FinanceSetup = () => {
  const {
    editingId,
    formData,
    setFormData,
    pagination,
    handleSubmit,
    handleDelete,
    resetForm,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    debtorDisplayValue,
    handleEdit,
    handleDebtorAccountSelect,
    applyCompanySelection,
    applyCreatedCompany,
  } = useFinanceCompanyPage();

  const { data: companyList, createCompanySetup } = useCompanySetup();
  const { data: prefixes } = useOgPrefixesCompany();
  const { data: vendorList } = useVendorCompany();
  const { data: orgTypes } = useOgOrgTypes();

  // กำหนดค่าเริ่มต้นของประเภทองค์กรแบบ Dynamic จาก DB
  useEffect(() => {
    if (!editingId) {
      if (!formData.type_company && orgTypes && orgTypes.length > 0) {
        const defaultOrg = orgTypes.find((t: any) => t.code === 'head-office' || t.code === 'HO') || orgTypes[0];
        if (defaultOrg) {
          setFormData((prev: any) => ({ ...prev, type_company: defaultOrg.code }));
        }
      }
    }
  }, [orgTypes, editingId, formData.type_company, setFormData]);

  // เช็คว่าประเภทองค์กรที่เลือกคือประเภท "สาขา" หรือไม่ โดยดูจาก DB จริง
  const isBranchSelected = useMemo(() => {
    const selectedOrg = orgTypes?.find((t: any) => t.code === formData.type_company);
    return selectedOrg 
      ? (selectedOrg.code?.toLowerCase() === 'branch' || selectedOrg.name?.includes('สาขา'))
      : false;
  }, [formData.type_company, orgTypes]);

  const prefixOptions = useMemo(
    () =>
      (prefixes || [])
        .filter((p) => p.og_prefixes_company_id != null)
        .map((p) => ({ value: p.og_prefixes_company_id as number, label: `${p.code_prefix} - ${p.prefix_name}` })),
    [prefixes]
  );

  const [showDebtorLookup, setShowDebtorLookup] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState<OgMainCompanyUpsertPayload>({
    License_Key: "",
    company_name: "",
    address_line: "",
    phone_number: "",
    tax_id: "",
    email: "",
  });

  const handleCompanySubmit = async () => {
    if (!companyForm.License_Key || !companyForm.company_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสบริษัทและชื่อบริษัท");
      return;
    }
    try {
      await createCompanySetup(companyForm);
      applyCreatedCompany(
        companyForm.License_Key || "",
        companyForm.company_name,
        formData,
      );
      setIsCompanyModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลบริษัทได้");
    }
  };

  const debtorLookupColumns = [
    { key: "account_code", label: "รหัสบัญชี", width: "30%" },
    { key: "vendor_name", label: "ชื่อบัญชี", width: "50%" },
    { key: "vendor_type", label: "ประเภท", width: "20%" },
  ];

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
      header: "ประเภทบริษัท",
      width: "15%",
      align: "center",
      render: (item: OgSetupFinanceCompanyRecord) => {
        const orgTypeObj = orgTypes?.find((t: any) => t.code === item.type_company);
        const displayName = orgTypeObj ? orgTypeObj.name : item.type_company;
        const isHeadOffice = item.type_company === "head-office" || item.type_company === "HQ" || displayName?.includes("สำนักงานใหญ่");
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isHeadOffice ? "bg-primary-50 text-primary-700" : "bg-blue-50 text-blue-700"
            }`}
          >
            {displayName}
          </span>
        );
      },
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item, vendorList)}
          {...(item.og_financial_company_id !== undefined
            ? { onDelete: () => handleDelete(item.og_financial_company_id!) }
            : {})}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหา รหัสบริษัท, ชื่อบริษัท, โทรศัพท์, อีเมล..."
        />
      </div>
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
                  value: item.license_key || "",
                  label: `${item.license_key || ""} - ${item.company_os_name}`,
                }))}
                onChange={(value) => {
                  const code = String(value || "");
                  const selectedItem = companyList?.find((i) => i.license_key === code);
                  applyCompanySelection(
                    code,
                    (selectedItem ? selectedItem.company_os_name : formData.company_os_name) ?? "",
                    formData,
                  );
                }}
                onTriggerCreate={(searchTerm) => {
                  setCompanyForm({
                    License_Key: searchTerm,
                    company_name: "",
                    address_line: "",
                    phone_number: "",
                    tax_id: "",
                    email: "",
                  });
                  setIsCompanyModalOpen(true);
                }}
                required
              />
              <FormInput
                type="select"
                label="รหัสคำนำหน้าบริษัท"
                placeholder="เลือกคำนำหน้าบริษัท"
                options={prefixOptions}
                value={formData.prefix_id?.toString() || ""}
                onChange={(v) => setFormData({ ...formData, prefix_id: v ? Number(v) : undefined })}
              />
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
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    const isNextBranch = orgTypes?.find((t: any) => t.code === nextVal)?.code?.toLowerCase() === 'branch' || orgTypes?.find((t: any) => t.code === nextVal)?.name?.includes('สาขา');
                    setFormData({
                      ...formData,
                      type_company: nextVal,
                      branch_no: !isNextBranch ? "" : formData.branch_no,
                    });
                  }}
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500  outline-none transition-all text-sm bg-white"
                >
                  <option value="" disabled>เลือกประเภทบริษัท...</option>
                  {orgTypes?.map((t: any) => (
                    <option key={t.code} value={t.code}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              {isBranchSelected && (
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
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        error={error}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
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

      <LookupModal
        open={showDebtorLookup}
        title="ค้นหาบัญชีลูกหนี้"
        columns={debtorLookupColumns}
        data={vendorList}
        onSelect={(item) => {
          handleDebtorAccountSelect(item, formData);
          setShowDebtorLookup(false);
        }}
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
              value={companyForm.License_Key ?? ""}
              onChange={(v) =>
                setCompanyForm((prev) => ({ ...prev, License_Key: v as string }))
              }
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="กรอกชื่อบริษัท"
              value={companyForm.company_name ?? ""}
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
