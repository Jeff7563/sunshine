import { TbBuildingWarehouse } from "react-icons/tb";
import { FaWarehouse } from "react-icons/fa6";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import { LookupInput } from '@/components';
import type { ColumnDefinition  } from '@/components';

import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import type { WarehouseItem, WarehouseFormData } from "../types";
import type { OgBranchRecord as BranchItem } from "@/regionAPI";
import type { OgSetupCompanyRecord as CompanyItem } from "@/regionAPI";
import { useOgBranch } from "@/regionAPI";
import {
  MOCK_WAREHOUSES,
  MOCK_COMPANIES,
  INITIAL_WAREHOUSE_FORM,
} from "@/mocks";
import { number } from "zod";

const WarehouseSetup = () => {
  const { data: branchData } = useOgBranch();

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
  } = useSetupCrud<WarehouseItem, WarehouseFormData>({
    initialData: MOCK_WAREHOUSES as any,
    initialForm: INITIAL_WAREHOUSE_FORM as any,
    idField: "id",
    searchFields: ["warehouse_code", "warehouse_name", "branch_name"],
    toFormData: (item: WarehouseItem) => ({
      company_id: item.company_id,
      branch_id: item.branch_id,
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      location: item.location ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: WarehouseFormData, id: number) => ({
      id,
      company_id: form.company_id ? Number(form.company_id) : undefined,
      branch_id: Number(form.branch_id),
      warehouse_code: form.warehouse_code,
      warehouse_name: form.warehouse_name,
      location: form.location,
      is_active: form.is_active ?? true,
      branch_name:
        branchData.find(
          (b: BranchItem) => b.branch_id === Number(form.branch_id),
        )?.branch_name || "ไม่ทราบสาขา",
      company_name: form.company_id
        ? MOCK_COMPANIES.find(
            (c: CompanyItem) => c.id === Number(form.company_id),
          )?.company_name || "ไม่ทราบบริษัท"
        : undefined,
    }),
    validate: (form: WarehouseFormData) =>
      !form.company_id || !form.branch_id || !form.warehouse_code
        ? "กรุณาเลือกบริษัท, สาขา และระบุรหัสคลัง"
        : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบคลังสินค้านี้?",
    entityLabel: "คลังสินค้า",
  });

  const columns: ColumnDefinition<WarehouseItem>[] = [
    {
      header: "รหัสคลัง",
      key: "warehouse_code",
      width: "15%",
    },
    {
      header: "ชื่อคลังสินค้า",
      key: "warehouse_name",
      width: "25%",
    },
    {
      header: "บริษัทที่สังกัด",
      key: "company_name",
      width: "25%",
      render: (item: WarehouseItem) => item.company_name || "-",
    },
    {
      header: "สาขาที่สังกัด",
      key: "branch_name",
      width: "25%",
      render: (item: WarehouseItem) => item.branch_name || "-",
    },
    {
      header: "ประเภทคลัง",
      key: "warehouse_type",
      width: "15%",
      render: (item: WarehouseItem) =>
        item.warehouse_type === "available_for_sale"
          ? "พร้อมขาย"
          : "จัดเก็บเท่านั้น",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item: WarehouseItem) => (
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
      width: "120px",
      render: (item: WarehouseItem) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (branchId: number | string) => {
    const branch = branchData.find(
      (b: BranchItem) => b.branch_id === Number(branchId),
    );
    return branch ? `${branch.branch_code} - ${branch.branch_name}` : "";
  };

  const getCompanyDisplay = (companyId: number | string | undefined) => {
    if (!companyId) return "";
    const company = MOCK_COMPANIES.find(
      (c: CompanyItem) => c.id === Number(companyId),
    );
    return company ? `${company.license_key} - ${company.company_name}` : "";
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าคลังสินค้า"
        subtitle="จัดการและตั้งค่าข้อมูลคลังสินค้าของคุณ"
        icon={FaWarehouse}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null ? "แก้ไขข้อมูลคลังสินค้า" : "เพิ่มคลังสินค้าใหม่"
          }
          icon={TbBuildingWarehouse}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="บริษัท"
              placeholder="เลือกบริษัท..."
              required
              value={String(formData.company_id ?? "")}
              displayValue={getCompanyDisplay(formData.company_id)}
              onSelect={(item: any) => updateField("company_id", item.id)}
              onChange={() => {}}
              lookupTitle="บริษัท"
              lookupColumns={[
                { key: "license_key", label: "License Key", width: "25%" },
                { key: "company_name", label: "ชื่อบริษัท", width: "75%" },
              ]}
              lookupData={MOCK_COMPANIES as any}
            />
            <LookupInput
              label="สาขา"
              placeholder="เลือกสาขา..."
              required
              value={number(formData.branch_id)}
              displayValue={getBranchDisplay(formData.branch_id)}
              onSelect={(item: any) => updateField("branch_id", item.branch_id)}
              onChange={() => {}}
              lookupTitle="สาขา"
              lookupColumns={[
                { key: "branch_code", label: "รหัสสาขา", width: "30%" },
                { key: "branch_name", label: "ชื่อสาขา", width: "70%" },
              ]}
              lookupData={branchData as any}
            />
            <FormInput
              label="รหัสคลัง"
              placeholder="เช่น W01"
              required
              value={formData.warehouse_code}
              onChange={(v: string | number | boolean) =>
                updateField("warehouse_code", v as string)
              }
            />
            <FormInput
              label="ชื่อคลังสินค้า"
              placeholder="เช่น คลัง 1"
              required
              value={formData.warehouse_name}
              onChange={(v: string | number | boolean) =>
                updateField("warehouse_name", v as string)
              }
            />
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                ประเภทคลัง
              </label>
              <select
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orangeUKH transition-all"
                value={formData.warehouse_type}
                onChange={(e) =>
                  updateField("warehouse_type", e.target.value as any)
                }
              >
                <option value="available_for_sale">
                  พร้อมขาย (Available for Sale)
                </option>
                <option value="storage_only">
                  จัดเก็บเท่านั้น (Storage Only)
                </option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
              onChange={(v: boolean) => updateField("is_active", v)}
            />
          </div>
          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<WarehouseItem>
        title="รายการคลังสินค้า"
        subtitle="ข้อมูลคลังสินค้าทั้งหมด"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาด้วยรหัส, ชื่อ, สาขา..."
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

export default WarehouseSetup;
