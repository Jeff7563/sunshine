import { useState, useMemo, useEffect } from "react";
import { TbShieldCheck } from "react-icons/tb";
import { FaShield } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import {
  useInsurverseCompany,
  type OgSetInsurverseCompanyRecord,
  type OgSetInsurverseCompanyUpsertPayload,
} from "@/regionAPI";
import { DashboardMainTable, SectionTitle } from "@/components";
import type { ColumnDefinition } from "@/components";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import { validateForm, insuranceCompanySchema } from "@/utils/validation";

type InsuranceCompany = OgSetInsurverseCompanyRecord;

// ปรับปรุง Type ให้รองรับ string สำหรับฟิลด์ที่เป็นตัวเลข เพื่อให้พิมพ์จุดทศนิยมได้ (Controlled Form Best Practice)
interface InsuranceCompanyFormData extends Omit<OgSetInsurverseCompanyUpsertPayload, 
  | 'insurverse_commission_insurance_pct' 
  | 'insurverse_commission_compulsory_pct' 
  | 'insurverse_commission_insurance_sales_pct' 
  | 'insurverse_commission_compulsory_sales_pct'
> {
  insurverse_commission_insurance_pct: string | number | undefined;
  insurverse_commission_compulsory_pct: string | number | undefined;
  insurverse_commission_insurance_sales_pct: string | number | undefined;
  insurverse_commission_compulsory_sales_pct: string | number | undefined;
}

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const defaultFormData: InsuranceCompanyFormData = {
  insurverse_company_code: "",
  insurverse_prefix_name: "",
  insurverse_company_name: "",
  insurverse_address_line1: "",
  insurverse_address_line2: "",
  insurverse_phone_number1: "",
  insurverse_phone_number2: "",
  insurverse_tax_id: "",
  insurverse_organization_type: "HQ",
  insurverse_branch_no: "",
  insurverse_commission_insurance_pct: undefined,
  insurverse_commission_compulsory_pct: undefined,
  insurverse_commission_insurance_sales_pct: undefined,
  insurverse_commission_compulsory_sales_pct: undefined,
  insurverse_remark: "",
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
  const [formData, setFormData] = useState<InsuranceCompanyFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["insurverse_company_code", "insurverse_company_name"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredItems.slice(startIndex, startIndex + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  // ฟังก์ชันกลางในการล้างและจัดรูปแบบข้อมูลก่อนทำ Validation และบันทึก
  const prepareData = (rawForm: InsuranceCompanyFormData): OgSetInsurverseCompanyUpsertPayload => {
    const parseCommission = (val: any) => {
      if (val === undefined || val === null || val === "") return 0;
      const num = Number(val);
      return isNaN(num) ? 0 : num;
    };

    return {
      ...rawForm,
      insurverse_commission_insurance_pct: parseCommission(rawForm.insurverse_commission_insurance_pct),
      insurverse_commission_compulsory_pct: parseCommission(rawForm.insurverse_commission_compulsory_pct),
      insurverse_commission_insurance_sales_pct: parseCommission(rawForm.insurverse_commission_insurance_sales_pct),
      insurverse_commission_compulsory_sales_pct: parseCommission(rawForm.insurverse_commission_compulsory_sales_pct),
    };
  };

  // จัดการเช็คข้อมูลซ้ำแยกออกมาให้อ่านง่ายขึ้น
  const checkDuplicateCode = (code: string, excludeId: number | null) => {
    return items.some((item) => item.insurverse_company_code === code && item.id !== excludeId);
  };

  const handleSubmit = async (validData?: OgSetInsurverseCompanyUpsertPayload) => {
    // ดึงข้อมูลที่ผ่านการ Prepare และ Validate แล้ว (ถ้าส่งมาจาก SetupFormActions) หรือทำการประมวลผลใหม่
    const dataToSubmit = validData || prepareData(formData);

    if (checkDuplicateCode(dataToSubmit.insurverse_company_code, editingId)) {
      await Alert.warning(
        "ข้อมูลซ้ำ",
        `รหัสบริษัท "${dataToSubmit.insurverse_company_code}" มีอยู่ในระบบแล้ว`,
      );
      return;
    }

    try {
      if (editingId) {
        await updateInsurverseCompany(editingId, dataToSubmit);
      } else {
        await createInsurverseCompany(dataToSubmit);
      }

      await Alert.success(
        editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว" : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );
      resetForm();
    } catch (err) {
      await Alert.error(
        "เกิดข้อผิดพลาด",
        editingId ? "ไม่สามารถอัพเดตข้อมูลได้" : "ไม่สามารถบันทึกข้อมูลได้",
      );
    }
  };

  const validateOnly = async (): Promise<OgSetInsurverseCompanyUpsertPayload | false> => {
    const processedData = prepareData(formData);
    const errors = validateForm(insuranceCompanySchema, processedData);
    
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find((err) => typeof err === "string");
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return false;
    }
    
    return processedData; // ส่งข้อมูลที่ผ่านการขัดเกลาและตรวจสอบแล้วไปให้ handleSubmit
  };

  const handleEdit = (item: InsuranceCompany) => {
    setEditingId(item.id);
    const { id, ...rest } = item;

    // Normalize organization type จากรูปแบบเก่าสู่รูปแบบมาตรฐานระบบใหม่
    if (rest.insurverse_organization_type === "head-office") {
      rest.insurverse_organization_type = "HQ";
    } else if (rest.insurverse_organization_type === "branch") {
      rest.insurverse_organization_type = "BRANCH";
    }

    setFormData(rest);
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?", "ยืนยันการลบ");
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

  const displayData = useMemo(
    () => ({
      รหัสบริษัท: formData.insurverse_company_code,
      ชื่อบริษัท: formData.insurverse_company_name,
      "ที่อยู่ 1": formData.insurverse_address_line1 || "-",
      "ที่อยู่ 2": formData.insurverse_address_line2 || "-",
      เบอร์โทรศัพท์: formData.insurverse_phone_number1 || "-",
      เบอร์โทรศัพท์สำรอง: formData.insurverse_phone_number2 || "-",
      เลขประจำตัวภาษี: formData.insurverse_tax_id || "-",
      ประเภทองค์กร: formData.insurverse_organization_type === "HQ" ? "สำนักงานใหญ่" : "สาขา",
      เลขที่สาขา: formData.insurverse_branch_no || "-",
      "คอมมิชชันประกันภัย %": formData.insurverse_commission_insurance_pct ?? "-",
      "คอมมิชชันประกันภัย พ.ร.บ. %": formData.insurverse_commission_compulsory_pct ?? "-",
      "คอมมิชชันพนักงานขาย %": formData.insurverse_commission_insurance_sales_pct ?? "-",
      "คอมมิชชัน พ.ร.บ. พนักงานขาย %": formData.insurverse_commission_compulsory_sales_pct ?? "-",
      หมายเหตุ: formData.insurverse_remark || "-",
      สถานะ: formData.insurverse_is_active ? "เปิด" : "ปิด",
    }),
    [formData],
  );

  const columns: ColumnDefinition<InsuranceCompany>[] = [
    { header: "รหัสบริษัท", key: "insurverse_company_code", width: "15%" },
    { header: "ชื่อบริษัท", key: "insurverse_company_name", width: "30%" },
    {
      header: "ที่อยู่ 1",
      key: "insurverse_address_line1",
      width: "20%",
      render: (item) => item.insurverse_address_line1 || "-",
    },
    {
      header: "ที่อยู่ 2",
      key: "insurverse_address_line2",
      width: "20%",
      render: (item) => item.insurverse_address_line2 || "-",
    },
    {
      header: "เบอร์โทร",
      key: "insurverse_phone_number1",
      width: "12%",
      render: (item) => item.insurverse_phone_number1 || "-",
    },
    {
      header: "เลขประจำตัวภาษี",
      key: "insurverse_tax_id",
      width: "12%",
      render: (item) => item.insurverse_tax_id || "-",
    },
    {
      header: "ประเภทองค์กร",
      key: "insurverse_organization_type",
      width: "12%",
      render: (item) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.insurverse_organization_type === "HQ"
              ? "bg-primary-50 text-primary-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.insurverse_organization_type === "HQ" ? "สำนักงานใหญ่" : "สาขา"}
        </span>
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
      render: (item) => (
        <span className={item.insurverse_is_active ? "text-green-600" : "text-red-600"}>
          {item.insurverse_is_active ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.id)} />,
    },
  ];

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัส, ชื่อบริษัท..." />
      </div>
      {editingId !== null && <SetupAddButton onClick={resetForm} label="เพิ่มข้อมูลใหม่" />}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="บริษัทประกันภัย"
        subtitle="Setup Insurance Companies - จัดการข้อมูลบริษัทประกันภัย"
        icon={TbShieldCheck}
      />

      <FormSection id="form-section" title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}>
        {/* ข้อมูลพื้นฐานบริษัท */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            ข้อมูลพื้นฐานบริษัท
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="รหัสบริษัท"
              placeholder="ระบุรหัสบริษัท"
              value={formData.insurverse_company_code}
              onChange={(value) => setFormData({ ...formData, insurverse_company_code: String(value) })}
              required
            />
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700 whitespace-nowrap">คำนำหน้าบริษัท</span>
              <select
                value={formData.insurverse_prefix_name ?? ""}
                onChange={(e) => setFormData({ ...formData, insurverse_prefix_name: e.target.value })}
                className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm bg-white"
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
              value={formData.insurverse_company_name}
              onChange={(value) => setFormData({ ...formData, insurverse_company_name: String(value) })}
              required
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.insurverse_tax_id ?? ""}
              onChange={(value) => setFormData({ ...formData, insurverse_tax_id: String(value) })}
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
                    insurverse_organization_type: e.target.value as InsuranceCompanyFormData["insurverse_organization_type"],
                  })
                }
                className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-sm bg-white"
              >
                <option value="HQ">สำนักงานใหญ่</option>
                <option value="BRANCH">สาขา</option>
              </select>
            </div>
            {formData.insurverse_organization_type === "BRANCH" && (
              <FormInput
                label="เลขที่สาขา"
                placeholder="ระบุเลขที่สาขา"
                value={formData.insurverse_branch_no ?? ""}
                onChange={(value) => setFormData({ ...formData, insurverse_branch_no: String(value) })}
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
              onChange={(value) => setFormData({ ...formData, insurverse_address_line1: String(value) })}
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.insurverse_address_line2 ?? ""}
              onChange={(value) => setFormData({ ...formData, insurverse_address_line2: String(value) })}
            />
            <FormInput
              label="เบอร์โทรศัพท์"
              placeholder="เบอร์โทรศัพท์"
              value={formData.insurverse_phone_number1 ?? ""}
              onChange={(value) => setFormData({ ...formData, insurverse_phone_number1: String(value) })}
              allowDigitsOnly
              maxLength={10}
            />
            <FormInput
              label="เบอร์โทรศัพท์สำรอง"
              placeholder="เบอร์โทรศัพท์สำรอง"
              value={formData.insurverse_phone_number2 ?? ""}
              onChange={(value) => setFormData({ ...formData, insurverse_phone_number2: String(value) })}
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
              label="คอมมิชชันประกันภัย %"
              placeholder="5.0"
              type="number"
              value={formData.insurverse_commission_insurance_pct ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_commission_insurance_pct: value })
              }
            />
            <FormInput
              label="คอมมิชชันประกันภัย พ.ร.บ. %"
              placeholder="3.0"
              type="number"
              value={formData.insurverse_commission_compulsory_pct ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_commission_compulsory_pct: value })
              }
            />
            <FormInput
              label="คอมมิชชันพนักงานขาย %"
              placeholder="2.0"
              type="number"
              value={formData.insurverse_commission_insurance_sales_pct ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_commission_insurance_sales_pct: value })
              }
            />
            <FormInput
              label="คอมมิชชัน พ.ร.บ. พนักงานขาย %"
              placeholder="1.5"
              type="number"
              value={formData.insurverse_commission_compulsory_sales_pct ?? ""}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_commission_compulsory_sales_pct: value })
              }
            />
          </div>
        </div>

        {/* หมายเหตุ */}
        <div className="mb-6 pb-4 border-b border-gray-200">
          <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
            หมายเหตุ
          </SectionTitle>
          <div className="grid grid-cols-1 gap-6">
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)"
              type="textarea"
              rows={3}
              value={formData.insurverse_remark ?? ""}
              onChange={(value) => setFormData({ ...formData, insurverse_remark: String(value) })}
            />
          </div>
        </div>

        <div className="mt-6">
          <IsActive
            value={formData.insurverse_is_active ?? true}
            onChange={(v) => setFormData({ ...formData, insurverse_is_active: v })}
          />
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          onBeforeSubmit={validateOnly}
          formData={displayData}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการบริษัทประกันภัย"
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
