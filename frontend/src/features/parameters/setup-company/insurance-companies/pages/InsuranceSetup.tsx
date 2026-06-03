import { useState, useMemo, useRef, useEffect } from "react";
import { TbShieldCheck } from "react-icons/tb";
import { FaShield } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import type {
  OgSetInsurverseCompanyRecord,
  OgSetInsurverseCompanyUpsertPayload,
} from "@/regionAPI/og/og_set_insurverse_company/types";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import type { LookupColumn } from "@/components/forms/LookupModal";
import { LookupInput } from "@/components";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import { validateForm, insuranceCompanySchema } from "@/utils/validation";
import { useInsurverseCompany } from "@/regionAPI/og/og_set_insurverse_company/hook";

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
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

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
              ? "bg-orange-50 text-orange-700"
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
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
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
    setShowForm(false);
  };

  const getCompanyDisplay = (code: string) => {
    if (!code) return '';
    const selected = items.find((item) => item.insurverse_company_code === code);
    if (!selected) return code;
    return `${selected.insurverse_company_code} - ${selected.insurverse_company_name}`;
  };

  const lookupColumns: LookupColumn[] = [
    { key: 'insurverse_company_code', label: 'รหัสบริษัท', width: '30%' },
    { key: 'insurverse_company_name', label: 'ชื่อบริษัท', width: '70%' },
  ];

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อบริษัท..."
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
        title="บริษัทประกันภัย"
        subtitle="Setup Insurance Companies - จัดการข้อมูลบริษัทประกันภัย"
        icon={TbShieldCheck}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}
        >
          {/* ข้อมูลพื้นฐานบริษัท */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพื้นฐานบริษัท
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LookupInput
                label="รหัสบริษัท"
                placeholder="เช่น INS001, INS002"
                value={formData.insurverse_company_code}
                displayValue={getCompanyDisplay(formData.insurverse_company_code)}
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    insurverse_company_code: String(value),
                  })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    insurverse_company_code: (item as InsuranceCompany).insurverse_company_code,
                    insurverse_company_name: (item as InsuranceCompany).insurverse_company_name,
                  });
                }}
                lookupColumns={lookupColumns}
                lookupData={items}
                lookupTitle="เลือกรหัสบริษัท"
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
                <span className="text-sm font-medium text-gray-700">ประเภทองค์กร</span>
                <select
                  value={formData.insurverse_organization_type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      insurverse_organization_type: e.target
                        .value as InsuranceCompanyFormData["insurverse_organization_type"],
                    })
                  }
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all text-sm bg-white"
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลที่อยู่และการติดต่อ
            </h3>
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
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลคอมมิชชัน
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormInput
                label="คอมมิชชันประกันภัยสมัครใจ %"
                placeholder="5.0"
                type="number"
                value={formData.insurverse_commission_insurance_pct ?? ''}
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
                value={formData.insurverse_commission_compulsory_pct ?? ''}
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
                value={formData.insurverse_commission_insurance_sales_pct ?? ''}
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
                value={formData.insurverse_commission_compulsory_sales_pct ?? ''}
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

          <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
        </FormSection>
      )}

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
    </div>
  );
};

export default InsuranceSetup;
