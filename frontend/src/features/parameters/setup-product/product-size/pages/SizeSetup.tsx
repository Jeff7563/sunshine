import { FaRulerCombined } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import AddDataButton from "@/features/parameters/shared/components/AddDataButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { SizeItem, SizeFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { MOCK_SIZES, INITIAL_SIZE_FORM } from "@/mocks/parameters";


const SizeSetup = () => {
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
  } = useSetupCrud<SizeItem, SizeFormData>({
    initialData: MOCK_SIZES as any,
    initialForm: INITIAL_SIZE_FORM as any,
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
    validate: (form) => (!form.size_cc ? "กรุณากรอกขนาดกระบอกสูบ (ซีซี)" : null),
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบขนาดกระบอกสูบนี้?",
    entityLabel: "ขนาดกระบอกสูบ",
  });

  const columns: ColumnDefinition<SizeItem>[] = [
    {
      header: "Size ID",
      key: "size_id",
      width: "30%",
    },
    {
      header: "ขนาด (ซีซี)",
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
      width: "10%",
      render: (item) => (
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
        title="ขนาดกระบอกสูบ (ซีซี)"
        subtitle="จัดการข้อมูลขนาดกระบอกสูบรถจักรยานยนต์"
        icon={FaRulerCombined}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขขนาดกระบอกสูบ" : "เพิ่มขนาดกระบอกสูบใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ขนาด (ซีซี)"
              placeholder="เช่น 125"
              required
              value={formData.size_cc}
              onChange={(v) => updateField("size_cc", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุหมายเหตุหรือรายละเอียดเพิ่มเติม..."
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
        title="รายการขนาดกระบอกสูบ"
        subtitle="ขนาดกระบอกสูบทั้งหมด (ซีซี)"
        icon={FaRulerCombined}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Size ID, ขนาด (ซีซี), หมายเหตุ..."
            />
            {!showForm && editingId === null && <AddDataButton onClick={() => setShowForm(true)} />}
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
