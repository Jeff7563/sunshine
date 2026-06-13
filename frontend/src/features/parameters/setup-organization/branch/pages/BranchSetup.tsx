import { TbBuilding } from "react-icons/tb";
import { FaBuilding } from "react-icons/fa6";
import { useState, useMemo } from "react";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { LookupInput } from "@/components";
import type { ColumnDefinition } from "@/components";

import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import { useOgBranch } from "@/regionAPI/og/og_branch/hook";
import { useOgProvince } from "@/regionAPI/og/og_province/hook";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import type { OgProvinceRecord } from "@/regionAPI/og/og_province/types";

const DEFAULT_FORM_DATA = {
  og_branch_code: "",
  og_branch_name: "",
  og_branch_status: true,
  og_branch_province_id: 0,
};

type BranchFormData = typeof DEFAULT_FORM_DATA;

const BranchSetup = () => {
  const {
    data: apiBranches,
    createBranch,
    updateBranch,
    deleteBranch,
  } = useOgBranch();
  const { data: provinces } = useOgProvince();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<BranchFormData>(DEFAULT_FORM_DATA);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const updateField = (key: keyof BranchFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleEdit = (item: OgBranchRecord) => {
    setEditingId(item.og_branch_id);
    setFormData({
      og_branch_code: item.og_branch_code,
      og_branch_name: item.og_branch_name,
      og_branch_status: item.og_branch_status,
      og_branch_province_id: item.og_branch_province_id,
    });
  };



  const handleDelete = async (id: number) => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบสาขานี้?")) {
      await deleteBranch(id);
      resetForm();
    }
  };

  const handleSubmit = async () => {
    if (!formData.og_branch_code || !formData.og_branch_name) {
      alert("กรุณากรอกรหัสและชื่อสาขา");
      return;
    }
    if (editingId) {
      await updateBranch(editingId, formData);
    } else {
      await createBranch(formData);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData(DEFAULT_FORM_DATA);
    setEditingId(null);
  };

  const filteredItems = useMemo(() => {
    return apiBranches.filter(
      (item) =>
        item.og_branch_code.includes(searchTerm) ||
        item.og_branch_name.includes(searchTerm),
    );
  }, [apiBranches, searchTerm]);

  const pagedItems = useMemo(() => {
    return filteredItems.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    );
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<OgBranchRecord>[] = [
    {
      header: "รหัสสาขา",
      key: "og_branch_code",
      width: "12%",
    },
    {
      header: "ชื่อสาขา",
      key: "og_branch_name",
      width: "18%",
    },
    {
      header: "จังหวัด",
      key: "og_branch_province_id",
      width: "15%",
      render: (item: OgBranchRecord) =>
        provinces.find((p) => p.province_id === item.og_branch_province_id)
          ?.province_name || "-",
    },
    {
      header: "สถานะทำงาน",
      key: "og_branch_status",
      align: "center",
      width: "10%",
      render: (item: OgBranchRecord) => (
        <span
          className={item.og_branch_status ? "text-green-600" : "text-gray-500"}
        >
          {item.og_branch_status ? "ทำงาน" : "ไม่ทำงาน"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "100px",
      render: (item: OgBranchRecord) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.og_branch_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จัดการสาขา"
        subtitle="จัดการข้อมูลสาขาขององค์กรที่ใช้ในระบบ"
        icon={FaBuilding}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูลสาขา" : "เพิ่มข้อมูลสาขาใหม่"}
        icon={TbBuilding}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormInput
            label="รหัสสาขา"
            placeholder="เช่น BR001"
            required
            value={formData.og_branch_code}
            onChange={(v: any) => updateField("og_branch_code", v)}
          />
          <FormInput
            label="ชื่อสาขา"
            placeholder="เช่น สำนักงานใหญ่"
            required
            value={formData.og_branch_name}
            onChange={(v: any) => updateField("og_branch_name", v)}
          />
          <LookupInput
            label="จังหวัด"
            placeholder="เช่น กรุงเทพมหานคร"
            value={String(formData.og_branch_province_id)}
            displayValue={
              provinces.find(
                (p) => p.province_id === formData.og_branch_province_id,
              )?.province_name || ""
            }
            onChange={() => {}}
            onSelect={(item: OgProvinceRecord) => {
              updateField("og_branch_province_id", item.province_id);
            }}
            lookupColumns={[
              { key: "province_id", label: "รหัส", width: "30%" },
              { key: "province_name", label: "จังหวัด", width: "70%" },
            ]}
            lookupData={provinces}
            lookupTitle="ค้นหาจังหวัด"
            selectOnRowClick={true}
          />
        </div>
        <div className="mt-4">
          <IsActive
            value={formData.og_branch_status}
            onChange={(v: boolean) => updateField("og_branch_status", v)}
          />
        </div>
        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการสาขา"
        subtitle="ข้อมูลสาขาทั้งหมด"
        icon={FaBuilding}
        columns={columns}
        // ใส่ฟังก์ชันแมปค่าดักตรงนี้ เพื่อแปลง og_branch_id มาเป็น id ที่ตารางต้องการ
        data={pagedItems.map((item) => ({ ...item, id: item.og_branch_id }))}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสสาขา, ชื่อสาขา, จังหวัด..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มสาขาใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage: currentPage,
          totalItems: filteredItems.length,
          pageSize: pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BranchSetup;
