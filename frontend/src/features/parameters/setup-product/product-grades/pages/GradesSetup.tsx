import { FaLayerGroup } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductGrade } from "@/regionAPI/pd";
import type { GradeItem, GradeFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const INITIAL_GRADE_FORM: GradeFormData = {
  grade_name: "",
  grade_description: "",
  is_active: true,
};

const GradesSetup = () => {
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
  } = useSetupCrud<GradeItem, GradeFormData>({
    initialData: [],
    initialForm: INITIAL_GRADE_FORM,
    searchFields: ["grade_name", "grade_description"],
    idField: "grade_id",
    toFormData: (item) => ({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      grade_id: id,
      grade_name: form.grade_name,
      grade_description: form.grade_description,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.grade_name ? "?????????????????" : null),
    deleteConfirmText: "????????????????????????????????????",
    entityLabel: "??????????",
  });

  const { data: gradeRows } = usePdProductGrade();

  useEffect(() => {
    setItems(
      gradeRows.map((row) => ({
        id: row.id,
        grade_id: row.id,
        grade_name: row.name,
        grade_description: "",
        is_active: true,
      }))
    );
  }, [gradeRows, setItems]);

  const columns: ColumnDefinition<GradeItem>[] = [
    {
      header: "Grade ID",
      key: "grade_id",
      width: "25%",
    },
    {
      header: "??????????????",
      key: "grade_name",
    },
    {
      header: "??????????",
      key: "grade_description",
      render: (item) => item.grade_description || "-",
    },
    {
      header: "?????",
      align: "center",
      width: "150px",
      render: (item) => (
        <span className={(item.is_active ?? item.isActive !== false) ? "text-green-600" : "text-red-600"}>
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
          onDelete={() => handleDelete(item.grade_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="??????????"
        subtitle="??????????????????????????????????"
        icon={FaLayerGroup}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "???????????" : "????????????????????"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="??????????????"
              placeholder="???? ???? A"
              required
              value={formData.grade_name}
              onChange={(v) => updateField("grade_name", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="?????????? / ????????"
                placeholder="?????????????????????????????????????????????..."
                value={formData.grade_description}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("grade_description", v as string)}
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

      <DashboardMainTable<GradeItem>
        title="?????????????????????????"
        subtitle="??????????"
        icon={FaLayerGroup}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "???????????????????" : "???????????"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="?????????????, ??????????..."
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

export default GradesSetup;
