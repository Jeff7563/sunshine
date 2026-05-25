import { FaPalette } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import { usePdProductColor } from "@/regionAPI/pd";
import type { ColorItem, ColorFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const INITIAL_COLOR_FORM: ColorFormData = {
  id: 0,
  color_name: "",
  remark: "",
  is_active: true,
};

const ColorSetup = () => {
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
  } = useSetupCrud<ColorItem, ColorFormData>({
    initialData: [],
    initialForm: INITIAL_COLOR_FORM,
    searchFields: ["color_id", "color_name", "remark"],
    toFormData: (item) => ({
      id: item.id,
      color_name: item.color_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      color_id: id,
      color_name: form.color_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.color_name ? "???????????????" : null),
    deleteConfirmText: "????????????????????????????",
    entityLabel: "????????",
  });

  const { data: colorRows } = usePdProductColor();

  useEffect(() => {
    setItems(
      colorRows.map((row) => ({
        id: row.id,
        color_id: row.id,
        color_name: row.name,
        remark: "",
        is_active: true,
      }))
    );
  }, [colorRows, setItems]);

  const columns: ColumnDefinition<ColorItem>[] = [
    {
      header: "Color ID",
      key: "color_id",
      width: "25%",
    },
    {
      header: "??????",
      key: "color_name",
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
            item.isActive !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.isActive !== false ? "????" : "???"}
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
      <div className="flex items-center justify-between">
        <SetupPageHeader
          title="????????"
          subtitle="????????????????????????????????"
          icon={FaPalette}
        />
      </div>

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "???????????" : "????????????????????"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="??????"
              placeholder="???? ?????"
              required
              value={formData.color_name}
              onChange={(v) => updateField("color_name", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="???????? / ???????????????????"
                placeholder="?????????????????????????????????????..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("remark", v as string)}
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

      <DashboardMainTable<ColorItem>
        title="?????????????????????????"
        subtitle="????????"
        icon={FaPalette}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "???????????????????" : "???????????"}
        headerActions={
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="????? Color ID, ??????, ????????..."
            />

            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </div>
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

export default ColorSetup;
