import { useState, useMemo, useRef, useEffect } from "react";
import { TbPlus, TbX, TbShieldCheck } from "react-icons/tb";
import { FaShield } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import {
  MOCK_INSURANCE_COMPANIES_DETAIL,
  INITIAL_INSURANCE_COMPANY_FORM,
} from "@/mocks";
import type { InsuranceCompany, InsuranceCompanyFormData } from "../types";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "../../../shared/components/ActionButtons";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const InsuranceSetup = () => {
  const [items, setItems] = useState<InsuranceCompany[]>(
    MOCK_INSURANCE_COMPANIES_DETAIL as any,
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<InsuranceCompanyFormData>(
    INITIAL_INSURANCE_COMPANY_FORM as any,
  );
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
        searchFields: ["companyCode", "companyName"],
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
      key: "companyCode",
      width: "15%",
    },
    {
      header: "ชื่อบริษัท",
      key: "companyName",
      width: "30%",
    },
    {
      header: "ที่อยู่",
      key: "address1",
      width: "20%",
      render: (item: InsuranceCompany) => item.address1 || "-",
    },
    {
      header: "เบอร์โทรศัพท์",
      key: "address2",
      width: "20%",
      render: (item: InsuranceCompany) => item.address2 || "-",
    },
    {
      header: "เบอร์โทร",
      key: "phone",
      width: "12%",
      render: (item: InsuranceCompany) => item.phone || "-",
    },
    {
      header: "เลขประจำตัวภาษี",
      key: "taxId",
      width: "12%",
      render: (item: InsuranceCompany) => item.taxId || "-",
    },
    {
      header: "ประเภทองค์กร",
      key: "organizationType",
      width: "12%",
      render: (item: InsuranceCompany) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            item.organizationType === "head-office"
              ? "bg-orange-50 text-orange-700"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {item.organizationType === "head-office" ? "สำนักงาน" : "สาขา"}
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
      render: (item: InsuranceCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.companyCode || !formData.companyName) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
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
    setFormData({
      companyCode: item.companyCode,
      companyName: item.companyName,
      address1: item.address1,
      address2: item.address2,
      phone: item.phone,
      taxId: item.taxId,
      organizationType: item.organizationType,
      insuranceCommission: item.insuranceCommission,
      compulsoryInsuranceCommission: item.compulsoryInsuranceCommission,
      salesStaffCommission: item.salesStaffCommission,
      compulsoryInsuranceSalesStaffCommission:
        item.compulsoryInsuranceSalesStaffCommission,
      is_active: item.is_active,
    });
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
    setFormData(INITIAL_INSURANCE_COMPANY_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อบริษัท..."
        />
      </div>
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
              value={formData.companyCode}
              onChange={(value) =>
                setFormData({ ...formData, companyCode: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="ระบุชื่อบริษัท"
              value={formData.companyName}
              onChange={(value) =>
                setFormData({ ...formData, companyName: String(value) })
              }
              required
            />
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.address1}
              onChange={(value) =>
                setFormData({ ...formData, address1: String(value) })
              }
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.address2}
              onChange={(value) =>
                setFormData({ ...formData, address2: String(value) })
              }
            />
            <FormInput
              label="เบอร์โทร"
              placeholder="เบอร์โทรศัพท์"
              value={formData.phone}
              onChange={(value) =>
                setFormData({ ...formData, phone: String(value) })
              }
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.taxId}
              onChange={(value) =>
                setFormData({ ...formData, taxId: String(value) })
              }
            />
            <FormInput
              label="องค์สินเชือพานก %"
              placeholder="5.0"
              type="number"
              value={formData.insuranceCommission}
              onChange={(value) =>
                setFormData({ ...formData, insuranceCommission: Number(value) })
              }
            />
            <FormInput
              label="พนกลักอบริษัท % (บังช้)"
              placeholder="3.0"
              type="number"
              value={formData.compulsoryInsuranceCommission}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  compulsoryInsuranceCommission: Number(value),
                })
              }
            />
            <FormInput
              label="พนกลักอบริษัท % (ขาย)"
              placeholder="2.0"
              type="number"
              value={formData.salesStaffCommission}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  salesStaffCommission: Number(value),
                })
              }
            />
            <FormInput
              label="พนกลักอบริษัท % (ขาย)"
              placeholder="1.5"
              type="number"
              value={formData.compulsoryInsuranceSalesStaffCommission}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  compulsoryInsuranceSalesStaffCommission: Number(value),
                })
              }
            />
            <div className="md:col-span-2 lg:col-span-3 flex items-center gap-3">
              <span className="block text-sm font-medium text-gray-700">
                ประเภทองค์กร
              </span>
              <select
                value={formData.organizationType}
                onChange={(e) =>
                  setFormData({ ...formData, organizationType: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">สำนักงาน</option>
                <option value="branch">สาขา</option>
              </select>
            </div>
            <div>
              <IsActive
                value={formData.is_active}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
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
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการบริษัทประกันภัย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaShield}
        columns={columns}
        data={paginatedItems}
        loading={false}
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
