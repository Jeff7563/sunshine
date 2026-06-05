import { FaLayerGroup } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductGrade } from "@/regionAPI/pd";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { GradeItem, GradeFormData, ProductDirection } from "../types";
import type { ColumnDefinition  } from '@/components';

const DIRECTION_OPTIONS = [
  { label: "สินค้าขาเข้า", value: "inbound" as ProductDirection },
  { label: "สินค้าขาออก", value: "outbound" as ProductDirection },
];

const INITIAL_GRADE_FORM: GradeFormData = {
  grade_name: "", 
  grade_description: "",
  grade_direction: "inbound",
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
    searchFields: ["grade_name", "grade_description", "grade_direction"],
    idField: "grade_id",
    toFormData: (item) => ({
      grade_name: item.grade_name,
      grade_description: item.grade_description ?? "",
      grade_direction: item.grade_direction ?? "inbound",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      grade_id: id,
      grade_name: form.grade_name,
      grade_description: form.grade_description,
      grade_direction: form.grade_direction,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.grade_name ? "กรุณาระบุชื่อเกรด" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "เกรดสินค้า",
  });

  const { data: gradeRows } = usePdProductGrade();

  useEffect(() => {
    if (!gradeRows) return;
    setItems(
      gradeRows.map((row): GradeItem => ({
        id: row.id,
        grade_id: row.id,
        grade_name: row.name,
        grade_description: (row as any).grade_description || "",
        grade_direction: ((row as any).grade_direction === "outbound" ? "outbound" : "inbound") as ProductDirection,
        is_active: (row as any).is_active ?? true,
      })),
    );
  }, [gradeRows, setItems]);

  const columns: ColumnDefinition<GradeItem>[] = [
    {
      header: "Grade ID",
      key: "grade_id",
      width: "25%",
    },
    {
      header: "ทิศทาง",
      key: "grade_direction",
      align: "center",
      width: "120px",
      render: (item) => (
        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
            item.grade_direction === "inbound"
              ? "bg-blue-50 text-blue-600 border border-blue-200"
              : "bg-orange-50 text-orange-600 border border-orange-200"
          }`}
        >
          {item.grade_direction === "inbound" ? "สินค้าขาเข้า" : "สินค้าขาออก"}
        </span>
      ),
    },
    {
      header: "ชื่อเกรด",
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
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "ใช้งาน" : "ไม่ใช้งาน"}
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
          onDelete={() => handleDelete(item.grade_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดสินค้า"
        subtitle="จัดการข้อมูลเกรดสินค้า"
        icon={FaLayerGroup}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="mb-6 w-[500px]">
              <SegmentedControl
                label="ทิศทางสินค้า"
                options={DIRECTION_OPTIONS}
                value={formData.grade_direction}
                onChange={(v) => updateField("grade_direction", v as ProductDirection)}
              />
            </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            

            <div>
              <FormInput
                label="ชื่อเกรด"
                placeholder="เช่น A"
                required
                value={formData.grade_name}
                onChange={(v) => updateField("grade_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="รายละเอียด / หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับเกรดสินค้า..."
                value={formData.grade_description}
                onChange={(v) => updateField("grade_description", v as string)}
              />
            </div>

            <div className="flex items-center h-11 ">
              <IsActive
                value={formData.is_active}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      <DashboardMainTable<GradeItem>
        title="รายการข้อมูลเกรดสินค้าทั้งหมด"
        subtitle="เกรดสินค้า"
        icon={FaLayerGroup}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่อเกรด, รายละเอียด..."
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

export default GradesSetup;
