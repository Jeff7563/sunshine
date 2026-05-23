import { useState, useMemo, useRef, useEffect } from "react";
import { TbX, TbShieldCheck } from "react-icons/tb";
import { FaShield } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import type { InsuranceCompany, InsuranceCompanyFormData } from "../types";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import { validateForm, insuranceCompanySchema } from "@/utils/validation";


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
  insurverse_branch_no: "00000",
  insurverse_commission_insurance_pct: '',
  insurverse_commission_compulsory_pct: '',
  insurverse_commission_insurance_sales_pct: '',
  insurverse_commission_compulsory_sales_pct: '',
  insurverse_remark: "",
  insurverse_is_active: true,
};

const InsuranceSetup = () => {
  const [items, setItems] = useState<InsuranceCompany[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<InsuranceCompanyFormData>(defaultFormData);
  const [showForm, setShowForm] = useState(false);
  const [loading] = useState(false);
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

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item,
        ),
      );
      setEditingId(null);
    } else {
      const newItem: InsuranceCompany = {
        id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1,
        ...formData,
      };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
      editingId
        ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
        : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
    );

    resetForm();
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
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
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
          ref={formSectionRef}
          title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสบริษัท"
              placeholder="เช่น INS001, INS002"
              value={formData.insurverse_company_code}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_company_code: String(value),
                })
              }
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
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.insurverse_address_line1}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_address_line1: String(value),
                })
              }
            />
          </div>
          <div className="lg:col-span-2 lg:col-start-1">
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.insurverse_address_line2}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_address_line2: String(value),
                })
              }
            />
            <FormInput
              label="เบอร์โทร"
              placeholder="เบอร์โทรศัพท์"
              value={formData.insurverse_phone_number1}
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
              label="เบอร์โทร 2"
              placeholder="เบอร์โทรศัพท์สำรอง"
              value={formData.insurverse_phone_number2}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_phone_number2: String(value),
                })
              }
              allowDigitsOnly
              maxLength={10}
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.insurverse_tax_id}
              onChange={(value) =>
                setFormData({ ...formData, insurverse_tax_id: String(value) })
              }
              allowDigitsOnly
              maxLength={13}
            />
            <FormInput
              label="คอมมิชชันประกันภัยสมัครใจ %"
              placeholder="5.0"
              type="number"
              value={formData.insurverse_commission_insurance_pct}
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
              value={formData.insurverse_commission_compulsory_pct}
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
              value={formData.insurverse_commission_insurance_sales_pct}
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
              value={formData.insurverse_commission_compulsory_sales_pct}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  insurverse_commission_compulsory_sales_pct: Number(value),
                })
              }
            />
            <div className="md:col-span-2 lg:col-span-3 flex items-center gap-3">
              <span className="block text-sm font-medium text-gray-700">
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
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงาน</option>
                <option value="branch">สาขา</option>
              </select>
            </div>
            <div>
              <IsActive
                value={formData.insurverse_is_active}
                onChange={(v) =>
                  setFormData({ ...formData, insurverse_is_active: v })
                }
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
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all active:scale-95"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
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