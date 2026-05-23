import { FaRulerCombined } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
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
    validate: (form) =>
      !form.size_cc ? "กรุณาระบุขนาดเครื่องยนต์ (CC)" : null,
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "ขนาดเครื่องยนต์ (CC)",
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
      })),
    );
  }, [sizeRows, setItems]);

  const columns: ColumnDefinition<SizeItem>[] = [
    {
      header: "Size ID",
      key: "size_id",
      width: "30%",
    },
    {
      header: "ขนาด (CC)",
      key: "size_cc",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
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
      header: "จัดการ",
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
        title="ตั้งค่าขนาดเครื่องยนต์ (CC)"
        subtitle="จัดการข้อมูลขนาดเครื่องยนต์"
        icon={FaRulerCombined}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="ขนาด (CC)"
                placeholder="เช่น 125"
                required
                value={formData.size_cc}
                onChange={(v) => updateField("size_cc", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ / เพิ่มเติม"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>

            <div className="flex items-center h-11 ">
              <IsActive
                value={!!formData.is_active}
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

      <DashboardMainTable<SizeItem>
        title="รายการข้อมูลขนาดเครื่องยนต์ทั้งหมด"
        subtitle="ขนาดเครื่องยนต์ (CC)"
        icon={FaRulerCombined}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Size ID, ขนาด (CC), หมายเหตุ..."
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

export default SizeSetup;
