import { TbBuilding } from "react-icons/tb";
import { FaBuilding } from "react-icons/fa6";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { LookupInput } from "@/components";
import type { ColumnDefinition } from "@/components";

import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import { INITIAL_BRANCH_FORM } from "@/mocks/organization";
import { useOgBranch } from "@/regionAPI/og/og_branch/hook";
import { useOgProvince } from "@/regionAPI/og/og_province/hook";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import type { OgProvinceRecord } from "@/regionAPI/og/og_province/types";

type BranchItem = OgBranchRecord & { id?: number };
type BranchFormData = Omit<OgBranchRecord, "branch_id"> & {
  wherework_id?: number | null;
  zone_id?: number | null;
  province_id?: number | null;
  branch_status?: number | null;
};

const BranchSetup = () => {
  const { data: apiBranches } = useOgBranch();
  const { data: provinces } = useOgProvince();

  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<BranchItem, BranchFormData>({
    initialData: apiBranches as any,
    initialForm: INITIAL_BRANCH_FORM as any,
    idField: "branch_id",
    searchFields: ["branch_code", "branch_name", "province_name", "zone_name"],
    toFormData: (item: BranchItem) => ({
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      wherework_id: item.wherework_id,
      wherework_name: item.wherework_name ?? "",
      branch_status: item.branch_status ?? 1,
      zone_id: item.zone_id,
      zone_name: item.zone_name ?? "",
      province_id: item.province_id,
      province_name: item.province_name ?? "",
    }),
    toItem: (form: BranchFormData, id: number) => ({
      id,
      branch_id: id,
      ...form,
      wherework_id: form.wherework_id ? Number(form.wherework_id) : null,
      branch_status: form.branch_status ? Number(form.branch_status) : null,
      zone_id: form.zone_id ? Number(form.zone_id) : null,
      province_id: form.province_id ? Number(form.province_id) : null,
    }),
    validate: (form: BranchFormData) =>
      !form.branch_code || !form.branch_name
        ? "กรุณากรอกรหัสและชื่อสาขา"
        : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบสาขานี้?",
    entityLabel: "สาขา",
  });

  const columns: ColumnDefinition<BranchItem>[] = [
    {
      header: "รหัสสาขา",
      key: "branch_code",
      width: "12%",
    },
    {
      header: "ชื่อสาขา",
      key: "branch_name",
      width: "18%",
    },
    {
      header: "ที่อยู่สาขา",
      key: "wherework_name",
      width: "15%",
      render: (item: BranchItem) => item.wherework_name || "-",
    },
    {
      header: "เขต",
      key: "zone_name",
      width: "12%",
      render: (item: BranchItem) => item.zone_name || "-",
    },
    {
      header: "จังหวัด",
      key: "province_name",
      width: "15%",
      render: (item: BranchItem) => item.province_name || "-",
    },
    {
      header: "สถานะทำงาน",
      key: "branch_status",
      align: "center",
      width: "10%",
      render: (item: BranchItem) => (
        <span
          className={
            item.branch_status === 1 ? "text-green-600" : "text-gray-500"
          }
        >
          {item.branch_status === 1 ? "ทำงาน" : "ไม่ทำงาน"}
        </span>
      ),
    },
    {
      header: "เปิด/ปิด",
      align: "center",
      width: "8%",
      render: (item) => (
        <span className={item.branch_status === 1 ? "text-green-600" : "text-red-600"}>
          {item.branch_status === 1 ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "100px",
      render: (item: BranchItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.branch_id)}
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

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูลสาขา" : "เพิ่มข้อมูลสาขาใหม่"}
          icon={TbBuilding}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LookupInput
              label="รหัสสาขา"
              placeholder="เช่น BR001"
              required
              value={formData.branch_code}
              displayValue={formData.branch_code}
              onChange={(value) => updateField("branch_code", value)}
              onSelect={(item) => {
                const selected = item as BranchItem;
                updateField("branch_code", String(selected.branch_code ?? ""));
                updateField("branch_name", String(selected.branch_name ?? ""));
                updateField("wherework_id", selected.wherework_id);
                updateField(
                  "wherework_name",
                  String(selected.wherework_name ?? ""),
                );
                updateField("branch_status", selected.branch_status ?? 1);
                updateField("zone_id", selected.zone_id);
                updateField("zone_name", String(selected.zone_name ?? ""));
                updateField("province_id", selected.province_id);
                updateField(
                  "province_name",
                  String(selected.province_name ?? ""),
                );
                updateField("branch_status", selected.branch_status ?? 1);
              }}
              lookupTitle="ค้นหารหัสสาขา"
              lookupColumns={[
                { key: "branch_code", label: "รหัสสาขา", width: "35%" },
                { key: "branch_name", label: "ชื่อสาขา", width: "65%" },
              ]}
              lookupData={apiBranches as BranchItem[]}
            />
            <FormInput
              label="ชื่อสาขา"
              placeholder="เช่น สำนักงานใหญ่"
              required
              value={formData.branch_name}
              onChange={(v: string | number | boolean) =>
                updateField("branch_name", v as string)
              }
            />
            <FormInput
              label="ที่อยู่สาขา"
              placeholder="ระบุชื่อ ที่อยู่หรือสถานที่ตั้งของสาขา"
              value={formData.wherework_name}
              onChange={(v: string | number | boolean) =>
                updateField("wherework_name", v as string)
              }
            />
            <FormInput
              label="เขต (Zone)"
              placeholder="เช่น ภาคกลาง"
              value={formData.zone_name}
              onChange={(v: string | number | boolean) =>
                updateField("zone_name", v as string)
              }
            />
            <LookupInput
              label="จังหวัด"
              placeholder="เช่น กรุงเทพมหานคร"
              value={formData.province_id ? String(formData.province_id) : ""}
              displayValue={formData.province_name}
              onChange={(value) => updateField("province_name", value)}
              onSelect={(item: OgProvinceRecord) => {
                updateField("province_id", item.province_id);
                updateField("province_name", item.province_name);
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
              value={!!formData.branch_status }
              onChange={(v: boolean) => updateField("branch_status", v ? 1 : 0)}
            />
          </div>
          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<BranchItem>
        title="รายการสาขา"
        subtitle="ข้อมูลสาขาทั้งหมด"
        icon={FaBuilding}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสสาขา, ชื่อสาขา, จังหวัด..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BranchSetup;
