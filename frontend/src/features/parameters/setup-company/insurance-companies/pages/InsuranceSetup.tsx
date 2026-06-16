import { useState, useMemo, useEffect } from "react";
import { TbShieldCheck } from "react-icons/tb";
import { FaShield } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import type {
  OgSetInsurverseCompanyRecord, OgSetInsurverseCompanyUpsertPayload, } from "@/regionAPI/og/og_set_insurverse_company/types";
import { DashboardMainTable, SectionTitle } from '@/components';
import type { ColumnDefinition } from "@/components";
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import { validateForm, insuranceCompanySchema } from "@/utils/validation";
import { useInsurverseCompany } from "@/regionAPI/og/og_set_insurverse_company/hook";
import { useCompanySetup } from "@/regionAPI";
import type { OgSetupCompanyUpsertPayload } from "@/regionAPI";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

type InsuranceCompany = OgSetInsurverseCompanyRecord;
type InsuranceCompanyFormData = OgSetInsurverseCompanyUpsertPayload;

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: InsuranceCompanyFormData = {
  insurverse_company_code: "",
  insurverse_company_name: "",
  insurverse_address_line1: "",
  insurverse_address_line2: "",
  insurverse_phone_number1: "",
  insurverse_phone_number2: "",
  insurverse_tax_id: "",
  insurverse_organization_type: "head-office",
  insurverse_branch_no: "",
  insurverse_commission_insurance_pct: undefined,
  insurverse_commission_compulsory_pct: undefined,
  insurverse_commission_insurance_sales_pct: undefined,
  insurverse_commission_compulsory_sales_pct: undefined,
  insurverse_is_active: true,
};

const InsuranceSetup = () => {
  const {
    data: items = [],
    loading,
    createInsurverseCompany,
    updateInsurverseCompany,
    deleteInsurverseCompany,
  } = useInsurverseCompany();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<InsuranceCompanyFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data: companyList, createCompanySetup } = useCompanySetup();

  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState<OgSetupCompanyUpsertPayload>({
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
        insurverse_company_code: companyForm.license_key,
        insurverse_company_name: companyForm.company_name,
      }));
      setIsCompanyModalOpen(false);
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลบริษัทได้");
    }
  };

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["insurverse_company_code", "insurverse_company_name"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<InsuranceCompany>[] = [
    {
      header: "รหัสบริษัท",
      key: "insurverse_company_code",
      width: "15%",
    },
    {
      header: "ชื่อบริษัท",
      key: "insurverse_company_name",
      width: "30%",
    },
    {
      header: "ที่อยู่",
      key: "insurverse_address_line1",
      width: "20%",
      render: (item: InsuranceCompany) => item.insurverse_address_line1 || "-",
    },
    {
      header: "เบอร์โทรศัพท์",
      key: "insurverse_address_line2",
      width: "20%",
      render: (item: InsuranceCompany) => item.insurverse_address_line2 || "-",
    },
    {
      header: "เบอร์โทร",
      key: "insurverse_phone_number1",
      width: "12%",
      render: (item: InsuranceCompany) => item.insurverse_phone_number1 || "-",
    },
    {
      header: "เลขประจำตัวภาษี",
      key: "insurverse_tax_id",
      width: "12%",
      render: (item: InsuranceCompany) => item.insurverse_tax_id || "-",
    },
    {
      header: "ประเภทองค์กร",
      key: "insurverse_organization_type",
      width: "12%",
      render: (item: InsuranceCompany) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.insurverse_organization_type === "head-office"
              ? "bg-primary-50 text-primary-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.insurverse_organization_type === "head-office"
            ? "สำนักงาน"
            : "สาขา"}
        </span>
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
      render: (item: InsuranceCompany) => (
        <span
          className={
            item.insurverse_is_active ? "text-green-600" : "text-red-600"
          }
        >
          {item.insurverse_is_active ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item: InsuranceCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    const errors = validateForm(insuranceCompanySchema, formData);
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
        await updateInsurverseCompany(editingId, formData);
        setEditingId(null);
      } else {
        await createInsurverseCompany(formData);
      }

      await Alert.success(
        editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      await Alert.error(
        "เกิดข้อผิดพลาด",
        editingId ? "ไม่สามารถอัพเดตข้อมูลได้" : "ไม่สามารถบันทึกข้อมูลได้",
      );
    }
  };

  const handleEdit = (item: InsuranceCompany) => {
    setEditingId(item.id);
    const { id, ...rest } = item;
    setFormData(rest);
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
      await deleteInsurverseCompany(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลได้");
    }
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
  };



  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อบริษัท..."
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
        title="บริษัทประกันภัย"
        subtitle="Setup Insurance Companies - จัดการข้อมูลบริษัทประกันภัย"
        icon={TbShieldCheck}
      />

      <FormSection
        id="form-section"
        title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}
      >
        {/* ข้อมูลพื้นฐานบริษัท */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            ข้อมูลพื้นฐานบริษัท
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InlineCreateSelect
              label="รหัสบริษัท"
              placeholder="เช่น INS001, INS002"
              value={formData.insurverse_company_code}
              options={(companyList || []).map((item) => ({
                value: item.license_key,
                label: `${item.license_key} - ${item.company_name}`,
              }))}
              onChange={(value) => {
                const code = String(value || "");
                const selectedItem = companyList?.find((i) => i.license_key === code);
                setFormData({
                  ...formData,
                  insurverse_company_code: code,
                  insurverse_company_name: selectedItem ? selectedItem.company_name : formData.insurverse_company_name,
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
            <FormInput
              label="ชื่อบริษัท"
              placeholder="ระบุชื่อบริษัท"
              value={formData.insurverse_company_name}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_company_name: String(value),
                })
              }
              required
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.insurverse_tax_id ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_tax_id: String(value) })
              }
              allowDigitsOnly
              maxLength={13}
            />
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">
                ประเภทองค์กร
              </span>
              <select
                value={formData.insurverse_organization_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    insurverse_organization_type: e.target
                      .value as InsuranceCompanyFormData["insurverse_organization_type"],
                  })
                }
                className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงานใหญ่</option>
                <option value="branch">สาขา</option>
              </select>
            </div>
            {formData.insurverse_organization_type === "branch" && (
              <FormInput
                label="เลขที่สาขา"
                placeholder="ระบุเลขที่สาขา"
                value={formData.insurverse_branch_no ?? ""}
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    insurverse_branch_no: String(value),
                  })
                }
              />
            )}
          </div>
        </div>

        {/* ข้อมูลที่อยู่และการติดต่อ */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            ข้อมูลที่อยู่และการติดต่อ
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.insurverse_address_line1 ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_address_line1: String(value),
                })
              }
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.insurverse_address_line2 ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_address_line2: String(value),
                })
              }
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="เบอร์โทรศัพท์"
              value={formData.insurverse_phone_number1 ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_phone_number1: String(value),
                })
              }
              allowDigitsOnly
              maxLength={10}
            />
            <FormInput
              label="เบอร์โทรศัพท์สำรอง"
              placeholder="เบอร์โทรศัพท์สำรอง"
              value={formData.insurverse_phone_number2 ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_phone_number2: String(value),
                })
              }
              allowDigitsOnly
              maxLength={10}
            />
          </div>
        </div>

        {/* ข้อมูลคอมมิชชัน */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            ข้อมูลคอมมิชชัน
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="คอมมิชชันประกันภัยสมัครใจ %"
              placeholder="5.0"
              type="number"
              value={formData.insurverse_commission_insurance_pct ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_commission_insurance_pct: Number(value),
                })
              }
            />
            <FormInput
              label="คอมมิชชันประกันภัย พ.ร.บ. %"
              placeholder="3.0"
              type="number"
              value={formData.insurverse_commission_compulsory_pct ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_commission_compulsory_pct: Number(value),
                })
              }
            />
            <FormInput
              label="คอมมิชชันทีมขายประกันสมัครใจ %"
              placeholder="2.0"
              type="number"
              value={formData.insurverse_commission_insurance_sales_pct ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_commission_insurance_sales_pct: Number(value),
                })
              }
            />
            <FormInput
              label="คอมมิชชันทีมขาย พ.ร.บ. %"
              placeholder="1.5"
              type="number"
              value={formData.insurverse_commission_compulsory_sales_pct ?? ""}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_commission_compulsory_sales_pct: Number(value),
                })
              }
            />
          </div>
        </div>

        <div className="mt-6">
          <IsActive
            value={formData.insurverse_is_active ?? true}
            onChange={(v) =>
              setFormData({ ...formData, insurverse_is_active: v })
            }
          />
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable
        title="รายการ...บริษัทประกันภัย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaShield}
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

      {isCompanyModalOpen && (
        <ModalFrame
          title="เพิ่มบริษัทใหม่"
          maxWidth="md"
          onClose={() => setIsCompanyModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="รหัสบริษัท"
              placeholder="เช่น INS001"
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

export default InsuranceSetup;
