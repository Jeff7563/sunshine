import { FaRulerCombined } from "react-icons/fa6";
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
import { usePdProductSize } from "@/regionAPI/pd";
import type { SizeItem, SizeFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const INITIAL_SIZE_FORM: SizeFormData = {
  size_cc: "",
  remark: "",
  is_active: true,
};


const SizeSetup = () => {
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
  } = useSetupCrud<SizeItem, SizeFormData>({
    initialData: [],
    initialForm: INITIAL_SIZE_FORM,
    idField: "size_id",
    searchFields: ["size_id", "size_cc", "remark"],
    toFormData: (item) => ({
      size_cc: item.size_cc,
      remark: item.remark ?? "",
      is_active: (item as any).is_active ?? (item as any).isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      size_id: id,
      size_cc: form.size_cc,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.size_cc ? "????????????? (????)" : null),
    deleteConfirmText: "??????????????????????????????",
    entityLabel: "???????????????",
  });

  const { data: sizeRows } = usePdProductSize();

  useEffect(() => {
    setItems(
      sizeRows.map((row) => ({
        id: row.id,
        size_id: row.id,
        size_cc: row.name,
        remark: "",
        is_active: true,
      }))
    );
  }, [sizeRows, setItems]);

  const columns: ColumnDefinition<SizeItem>[] = [
    {
      header: "Size ID",
      key: "size_id",
      width: "30%",
    },
    {
      header: "???? (????)",
      key: "size_cc",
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
        <IsActive
          value={!!(item.is_active ?? item.isActive !== false)}
          onChange={() => {}}
        />
      ),
    },
    {
      header: "??????",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.size_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="??????????????? (????)"
        subtitle="???????????????????????????????????????"
        icon={FaRulerCombined}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "???????????" : "????????????????????"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="???? (????)"
              placeholder="???? 125"
              required
              value={formData.size_cc}
              onChange={(v) => updateField("size_cc", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="???????? / ???????????????????"
                placeholder="???????????????????????..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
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

      <DashboardMainTable<SizeItem>
        title="?????????????????????????"
        subtitle="??????????????? (????)"
        icon={FaRulerCombined}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "???????????????????" : "???????????"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="????? Size ID, ???? (????), ????????..."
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

export default SizeSetup;
