import { FaShieldHalved } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductCondition } from "@/regionAPI/pd";
import type { ConditionItem, ConditionFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const INITIAL_CONDITION_FORM: ConditionFormData = {
  cond_name: "",
  is_active: true,
};

const ConditionsSetup = () => {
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
  } = useSetupCrud<ConditionItem, ConditionFormData>({
    initialData: [],
    initialForm: INITIAL_CONDITION_FORM,
    searchFields: ["cond_id", "cond_name"],
    toFormData: (item) => ({
      cond_name: item.cond_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      cond_id: id,
      cond_name: form.cond_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.cond_name ? "กรุณาระบุชื่อสภาพสินค้า" : null),
    idField: "cond_id",
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "สภาพสินค้า",
  });

  const { data: conditionRows } = usePdProductCondition();

  useEffect(() => {
    setItems(
      conditionRows.map((row) => ({
        id: row.id,
        cond_id: row.id,
        cond_name: row.name,
        is_active: true,
      })),
    );
  }, [conditionRows, setItems]);

  const columns: ColumnDefinition<ConditionItem>[] = [
    {
      header: "Cond ID",
      key: "cond_id",
      width: "30%",
    },
    {
      header: "ชื่อสภาพสินค้า",
      key: "cond_name",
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
          onDelete={() => handleDelete(item.cond_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สภาพสินค้า"
        subtitle="จัดการข้อมูลสภาพสินค้า"
        icon={FaShieldHalved}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อสภาพสินค้า"
              placeholder="เช่น ใหม่"
              required
              value={formData.cond_name}
              onChange={(v) => updateField("cond_name", v as string)}
            />
            <div className="mt-4 flex items-center h-11">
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

      <DashboardMainTable<ConditionItem>
        title="รายการข้อมูลสภาพสินค้าทั้งหมด"
        subtitle="สภาพสินค้า"
        icon={FaShieldHalved}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Cond ID, ชื่อสภาพสินค้า..."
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

export default ConditionsSetup;
