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
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import type { WarehouseItem, WarehouseFormData } from "../types";
import type { OgBranchRecord as BranchItem } from "@/regionAPI";
import type { OgMainCompanyRecord as CompanyItem } from "@/regionAPI";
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
      company_os_id: item.company_os_id,
      branch_id: item.branch_id,
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      location: item.location ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: WarehouseFormData, id: number) => ({
      id,
      company_os_id: form.company_os_id ? Number(form.company_os_id) : undefined,
      branch_id: Number(form.branch_id),
      warehouse_code: form.warehouse_code,
      warehouse_name: form.warehouse_name,
      location: form.location,
      is_active: form.is_active ?? true,
      branch_name:
        branchData.find(
          (b: BranchItem) => b.branch_id === Number(form.branch_id),
        )?.branch_name || "เนเธกเนเธ—เธฃเธฒเธเธชเธฒเธเธฒ",
      company_name: form.company_os_id
        ? MOCK_COMPANIES.find(
            (c: CompanyItem) => c.id === Number(form.company_os_id),
          )?.company_name || "เนเธกเนเธ—เธฃเธฒเธเธเธฃเธดเธฉเธฑเธ—"
        : undefined,
    }),
    validate: (form: WarehouseFormData) =>
      !form.company_os_id || !form.branch_id || !form.warehouse_code
        ? "เธเธฃเธธเธ“เธฒเน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ—, เธชเธฒเธเธฒ เนเธฅเธฐเธฃเธฐเธเธธเธฃเธซเธฑเธชเธเธฅเธฑเธ"
        : null,
    deleteConfirmText: "เธเธธเธ“เนเธเนเนเธเธซเธฃเธทเธญเนเธกเนเธ—เธตเนเธเธฐเธฅเธเธเธฅเธฑเธเธชเธดเธเธเนเธฒเธเธตเน?",
    entityLabel: "เธเธฅเธฑเธเธชเธดเธเธเนเธฒ",
  });

  const columns: ColumnDefinition<WarehouseItem>[] = [
    {
      header: "เธฃเธซเธฑเธชเธเธฅเธฑเธ",
      key: "warehouse_code",
      width: "15%",
    },
    {
      header: "เธเธทเนเธญเธเธฅเธฑเธเธชเธดเธเธเนเธฒ",
      key: "warehouse_name",
      width: "25%",
    },
    {
      header: "เธเธฃเธดเธฉเธฑเธ—เธ—เธตเนเธชเธฑเธเธเธฑเธ”",
      key: "company_name",
      width: "25%",
      render: (item: WarehouseItem) => item.company_name || "-",
    },
    {
      header: "เธชเธฒเธเธฒเธ—เธตเนเธชเธฑเธเธเธฑเธ”",
      key: "branch_name",
      width: "25%",
      render: (item: WarehouseItem) => item.branch_name || "-",
    },
    {
      header: "เธเธฃเธฐเน€เธ เธ—เธเธฅเธฑเธ",
      key: "warehouse_type",
      width: "15%",
      render: (item: WarehouseItem) =>
        item.warehouse_type === "available_for_sale"
          ? "เธเธฃเนเธญเธกเธเธฒเธข"
          : "เธเธฑเธ”เน€เธเนเธเน€เธ—เนเธฒเธเธฑเนเธ",
    },
    {
      header: "เธชเธ–เธฒเธเธฐ",
      align: "center",
      width: "120px",
      render: (item: WarehouseItem) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เน€เธเธดเธ”" : "เธเธดเธ”"}
        </span>
      ),
    },
    {
      header: "เธเธฑเธ”เธเธฒเธฃ",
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

  const getBranchDisplay = (branchId: number | string | undefined) => {
    if (branchId === undefined) return "";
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
        title="เธ•เธฑเนเธเธเนเธฒเธเธฅเธฑเธเธชเธดเธเธเนเธฒ"
        subtitle="เธเธฑเธ”เธเธฒเธฃเนเธฅเธฐเธ•เธฑเนเธเธเนเธฒเธเนเธญเธกเธนเธฅเธเธฅเธฑเธเธชเธดเธเธเนเธฒเธเธญเธเธเธธเธ“"
        icon={FaWarehouse}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null ? "เนเธเนเนเธเธเนเธญเธกเธนเธฅเธเธฅเธฑเธเธชเธดเธเธเนเธฒ" : "เน€เธเธดเนเธกเธเธฅเธฑเธเธชเธดเธเธเนเธฒเนเธซเธกเน"
        }
        icon={TbBuildingWarehouse}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LookupInput
            label="เธเธฃเธดเธฉเธฑเธ—"
            placeholder="เน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ—..."
            required
            value={String(formData.company_os_id ?? "")}
            displayValue={getCompanyDisplay(formData.company_os_id)}
            onSelect={(item: any) => updateField("company_os_id", item.id)}
            onChange={() => {}}
            lookupTitle="เธเธฃเธดเธฉเธฑเธ—"
            lookupColumns={[
              { key: "license_key", label: "License Key", width: "25%" },
              { key: "company_name", label: "เธเธทเนเธญเธเธฃเธดเธฉเธฑเธ—", width: "75%" },
            ]}
            lookupData={(MOCK_COMPANIES as any)?.filter((item: any) => item.is_active !== false)}
          />
          <LookupInput
            label="เธชเธฒเธเธฒ"
            placeholder="เน€เธฅเธทเธญเธเธชเธฒเธเธฒ..."
            required
            value={formData.branch_id}
            displayValue={getBranchDisplay(formData.branch_id)}
            onSelect={(item: any) => updateField("branch_id", item.branch_id)}
            onChange={() => {}}
            lookupTitle="เธชเธฒเธเธฒ"
            lookupColumns={[
              { key: "branch_code", label: "เธฃเธซเธฑเธชเธชเธฒเธเธฒ", width: "30%" },
              { key: "branch_name", label: "เธเธทเนเธญเธชเธฒเธเธฒ", width: "70%" },
            ]}
            lookupData={(branchData as any)?.filter((item: any) => item.is_active !== false)}
          />
          <FormInput
            label="เธฃเธซเธฑเธชเธเธฅเธฑเธ"
            placeholder="เน€เธเนเธ W01"
            required
            value={formData.warehouse_code}
            onChange={(v: string | number | boolean) =>
              updateField("warehouse_code", v as string)
            }
          />
          <FormInput
            label="เธเธทเนเธญเธเธฅเธฑเธเธชเธดเธเธเนเธฒ"
            placeholder="เน€เธเนเธ เธเธฅเธฑเธ 1"
            required
            value={formData.warehouse_name}
            onChange={(v: string | number | boolean) =>
              updateField("warehouse_name", v as string)
            }
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-700">
              เธเธฃเธฐเน€เธ เธ—เธเธฅเธฑเธ
            </label>
            <select
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 transition-all"
              value={formData.warehouse_type}
              onChange={(e) =>
                updateField("warehouse_type", e.target.value as any)
              }
            >
              <option value="available_for_sale">
                เธเธฃเนเธญเธกเธเธฒเธข (Available for Sale)
              </option>
              <option value="storage_only">
                เธเธฑเธ”เน€เธเนเธเน€เธ—เนเธฒเธเธฑเนเธ (Storage Only)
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
        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable<WarehouseItem>
        title="เธฃเธฒเธขเธเธฒเธฃเธเธฅเธฑเธเธชเธดเธเธเนเธฒ"
        subtitle="เธเนเธญเธกเธนเธฅเธเธฅเธฑเธเธชเธดเธเธเนเธฒเธ—เธฑเนเธเธซเธกเธ”"
        icon={FaWarehouse}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธ—เธตเนเธเนเธเธซเธฒ" : "เนเธกเนเธเธเธเนเธญเธกเธนเธฅ"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="เธเนเธเธซเธฒเธ”เนเธงเธขเธฃเธซเธฑเธช, เธเธทเนเธญ, เธชเธฒเธเธฒ..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เน€เธเธดเนเธกเธเธฅเธฑเธเธชเธดเธเธเนเธฒเนเธซเธกเน" />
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
