import { useEffect, useMemo } from "react";
import { TbBuildingWarehouse } from "react-icons/tb";
import { FaWarehouse } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable, LookupInput } from '@/components';
import type { ColumnDefinition } from '@/components';

import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";

import type { WarehouseRecord } from "@/regionAPI/st/st_warehouses/types";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import { useStWarehouseTypes } from "@/regionAPI/st/st_warehouse_types/hook";
import { useOgBranch } from "@/regionAPI";
import { useAuth } from "@/regionAPI/auth/useAuth";
import {
  useWarehousePage,
  EMPTY_WAREHOUSE_FORM,
} from "@/regionAPI/st/st_warehouses/useWarehousePage";

const WarehouseSetup = () => {
  const { account } = useAuth();
  const { data: branches } = useOgBranch();
  const { data: warehouseTypes } = useStWarehouseTypes();

  const branchFromToken = useMemo<
    Pick<typeof EMPTY_WAREHOUSE_FORM, "og_branch_id" | "branch_code" | "branch_name">
  >(
    () => ({
      og_branch_id: account?.branch_id ?? null,
      branch_code: account?.branch_code ?? "",
      branch_name: account?.branch_name ?? "",
    }),
    [account?.branch_id, account?.branch_code, account?.branch_name],
  );

  const initialForm = useMemo(
    () => ({ ...EMPTY_WAREHOUSE_FORM, ...branchFromToken }),
    [branchFromToken],
  );

  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetToBranchForm,
    loading,
  } = useWarehousePage(initialForm);

  useEffect(() => {
    if (!editingId && account?.branch_id) {
      resetToBranchForm(initialForm);
    }
  }, [account?.branch_id, editingId, resetToBranchForm, initialForm]);

  const warehouseTypeOptions = warehouseTypes
    .filter(t => t.is_active)
    .map(t => ({ value: t.type_code, label: t.type_name }));

  const warehouseTypeLabel = (value: string) =>
    warehouseTypes.find(t => t.type_code === value)?.type_name ?? value;

  const columns: ColumnDefinition<WarehouseRecord>[] = [
    { header: "รหัสคลัง", key: "warehouse_code", width: "15%" },
    { header: "ชื่อคลังสินค้า", key: "warehouse_name", width: "25%" },
    {
      header: "สาขาที่สังกัด",
      key: "branch_name",
      width: "25%",
      render: (item) => item.branch_name || "-",
    },
    {
      header: "ประเภทคลัง",
      key: "warehouse_type",
      width: "15%",
      render: (item) => warehouseTypeLabel(item.warehouse_type),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.st_warehouses_id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (og_branch_id: number | null) => {
    if (!og_branch_id) return "";
    const b = branches.find(b => b.og_branch_id === og_branch_id);
    if (b) return `${b.og_branch_code} - ${b.og_branch_name}`;
    if (formData.branch_name) {
      return formData.branch_code
        ? `${formData.branch_code} - ${formData.branch_name}`
        : formData.branch_name;
    }
    return "";
  };

  const resetForm = () => {
    resetToBranchForm(initialForm);
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าคลังสินค้า"
        subtitle="จัดการและตั้งค่าข้อมูลคลังสินค้าของคุณ"
        icon={FaWarehouse}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูลคลังสินค้า" : "เพิ่มคลังสินค้าใหม่"}
        icon={TbBuildingWarehouse}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LookupInput
            label="สาขา"
            placeholder="เลือกสาขา..."
            required
            value={String(formData.og_branch_id ?? "")}
            displayValue={getBranchDisplay(formData.og_branch_id)}
            onSelect={(item: OgBranchRecord) => {
              updateField("og_branch_id", item.og_branch_id);
              updateField("branch_code", item.og_branch_code);
              updateField("branch_name", item.og_branch_name);
            }}
            onChange={() => {}}
            lookupTitle="สาขา"
            lookupColumns={[
              { key: "og_branch_code", label: "รหัสสาขา", width: "30%" },
              { key: "og_branch_name", label: "ชื่อสาขา", width: "70%" },
            ]}
            lookupData={branches.filter(b => b.og_branch_status !== false)}
          />
          <FormInput
            label="รหัสคลัง"
            placeholder="เช่น W01"
            required
            value={formData.warehouse_code}
            onChange={(v) => updateField("warehouse_code", v as string)}
          />
          <FormInput
            label="ชื่อคลังสินค้า"
            placeholder="เช่น คลัง 1"
            required
            value={formData.warehouse_name}
            onChange={(v) => updateField("warehouse_name", v as string)}
          />
          <FormInput
            label="ที่ตั้ง"
            placeholder="ระบุที่ตั้งคลัง"
            value={formData.location_text}
            onChange={(v) => updateField("location_text", v as string)}
          />
          <FormInput
            label="ประเภทคลัง"
            type="select"
            required
            value={formData.warehouse_type}
            onChange={(v) => updateField("warehouse_type", v as string)}
            options={[{ value: "", label: "-- เลือกประเภทคลัง --" }, ...warehouseTypeOptions]}
          />
        </div>
        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v: boolean) => updateField("is_active", v)}
          />
        </div>
        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<WarehouseRecord>
        title="รายการคลังสินค้า"
        subtitle="ข้อมูลคลังสินค้าทั้งหมด"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาด้วยรหัส, ชื่อ, สาขา..."
            />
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

export default WarehouseSetup;
