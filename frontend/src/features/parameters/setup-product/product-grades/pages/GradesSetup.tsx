import { FaLayerGroup } from "react-icons/fa6";
import FormSection from "../../shared/components/FormSection";
import FormInput from "../../shared/components/FormInput";
import StatusBadge from "../../shared/components/StatusBadge";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../shared/components/ActionButtons";
import type { GradeItem, GradeFormData } from "../types";
import { GRADE_MOCK_DATA, GRADE_INITIAL_FORM } from "../mocks/grades.mocks";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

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
    initialData: GRADE_MOCK_DATA,
    initialForm: GRADE_INITIAL_FORM,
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
    validate: (form) => (!form.grade_name ? "กรุณากรอกชื่อเกรด" : null),
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบเกรดสินค้านี้?",
    entityLabel: "เกรดสินค้า",
  });

  const columns: ColumnDefinition<GradeItem>[] = [
    {
      header: "Grade ID",
      key: "grade_id",
      width: "25%",
    },
    {
      header: "ชื่อเกรดสินค้า",
      key: "grade_name",
    },
    {
      header: "รายละเอียด",
      key: "grade_description",
      render: (item) => item.grade_description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item) => (
        <StatusBadge
          isActive={item.is_active ?? item.isActive !== false}
          type="active"
          onChange={(v) => {
            setItems((prev: GradeItem[]) =>
              prev.map((it) =>
                it.grade_id === item.grade_id
                  ? { ...it, is_active: v, isActive: v }
                  : it,
              ),
            );
          }}
        />
      ),
    },
    {
      header: "จัดการ",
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
        title="เกรดสินค้า"
        subtitle="จัดการข้อมูลเกรดสินค้าที่ใช้ในระบบ"
        icon={FaLayerGroup}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อเกรดสินค้า"
              placeholder="เช่น เกรด A"
              required
              value={formData.grade_name}
              onChange={(v) => updateField("grade_name", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียด / คำอธิบาย"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับเกรดสินค้านี้..."
                value={formData.grade_description}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("grade_description", v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <StatusBadge
              isActive={formData.is_active}
              type="status"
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
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="เกรดสินค้า"
        icon={FaLayerGroup}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่อเกรด, รายละเอียด..."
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
