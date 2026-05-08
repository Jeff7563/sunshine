import { FaRulerCombined } from "react-icons/fa6";
import FormSection from "../../shared/components/FormSection";
import FormInput from "../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../shared/components/ActionButtons";
import type { SizeItem, SizeFormData } from "../types";
import { SIZE_MOCK_DATA, SIZE_INITIAL_FORM } from "../mocks/size.mocks";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";


const SizeSetup = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<SizeItem, SizeFormData>({
    initialData: SIZE_MOCK_DATA,
    initialForm: SIZE_INITIAL_FORM,
    idField: "size_id",
    searchFields: ["size_id", "size_cc", "remark"],
    toFormData: (item) => ({
      size_cc: item.size_cc,
      remark: item.remark ?? "",
    }),
    toItem: (form, id) => ({
      id,
      size_id: id,
      size_cc: form.size_cc,
      remark: form.remark,
    }),
    validate: (form) => (!form.size_cc ? "กรุณากรอกขนาด (ซีซี)" : null),
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบขนาดนี้?",
    entityLabel: "ขนาดเครื่องยนต์",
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
      width: "150px",
      render: (item) => (
        <IsActive
          value={(item as any).is_active ?? true}
          onChange={() => {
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
          onDelete={() => handleDelete(item.size_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ขนาดเครื่องยนต์ (ซีซี)"
        subtitle="จัดการข้อมูลขนาดเครื่องยนต์ที่ใช้ในระบบ"
        icon={FaRulerCombined}
      />

      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
      )}

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label="ขนาด (ซีซี)"
              placeholder="เช่น 125"
              required
              value={formData.size_cc}
              onChange={(v) => updateField("size_cc", v as string)}
            />
            <div className="lg:col-span-3">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("remark", v as string)}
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
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ขนาดเครื่องยนต์ (ซีซี)"
        icon={FaRulerCombined}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage="ไม่พบข้อมูล"
        headerActions={
          !showForm && editingId === null ? (
            <SetupAddButton onClick={() => setShowForm(true)} />
          ) : null
        }
      />
    </div>
  );
};

export default SizeSetup;
