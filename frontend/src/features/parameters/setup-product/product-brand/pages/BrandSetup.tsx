import { FaPencil } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductBrand } from "@/regionAPI/pd";
import type { BrandItem, BrandFormData } from "../types";
const BRAND_INITIAL_FORM = { brand_name: "", remark: "", is_active: true };
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

// --- Component ----------------------------------------------------------------

const BrandSetup = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    setItems,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<BrandItem, BrandFormData>({
    initialData: [],
    initialForm: BRAND_INITIAL_FORM,
    searchFields: ["brand_id", "brand_name", "remark"],
    toFormData: (item) => ({
      brand_name: item.brand_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: id,
      brand_name: form.brand_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.brand_name) return "?????????????????????????";
      return null;
    },
    deleteConfirmText: "??????????????????????????????????????",
    entityLabel: "????????????",
  });

  const { data: brandRows } = usePdProductBrand();

  useEffect(() => {
    setItems(
      brandRows.map((row) => ({
        id: row.id,
        brand_id: row.id,
        brand_name: row.name,
        remark: "",
        is_active: true,
      }))
    );
  }, [brandRows, setItems]);

  const columns: ColumnDefinition<BrandItem>[] = [
    {
      header: "??????????",
      key: "brand_id",
    },
    {
      header: "????????????????",
      key: "brand_name",
    },
    {
      header: "????????",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "?????",
      align: "center",
      width: "150px",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "????" : "???"}
        </span>
      ),
    },
    {
      header: "??????",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="????????????"
        subtitle="????????????????????????????????????"
        icon={FaPencil}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "???????????" : "????????????????????"}
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="????????????????"
              placeholder="???? Honda"
              value={formData.brand_name}
              onChange={(v) => updateField("brand_name", v as string)}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label="???????? / ???????????????????"
                placeholder="???????????????????????????????????????????????..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
                type="textarea"
                rows={2}
              />
            </div>
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<BrandItem>
        title="?????????????????????????"
        subtitle="????????????"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as BrandItem[]}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="????? ??????????, ??????????, ????????..."
            />
            {!showForm && editingId === null && <SetupAddButton onClick={() => setShowForm(true)} />}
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

export default BrandSetup;
