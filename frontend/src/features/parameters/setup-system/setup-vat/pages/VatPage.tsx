import { FaPercent } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { VatItem, VatFormData } from "../types";

const VAT_INITIAL_FORM: VatFormData = {
  vat_percentage: "",
  is_active: true,
};

const VatPage = () => {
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
  } = useSetupCrud<VatItem, VatFormData>({
    initialData: [],
    initialForm: VAT_INITIAL_FORM,
    idField: "vat_id",
    searchFields: ["vat_id", "vat_percentage"],
    toFormData: (item: VatItem) => ({
      vat_percentage: item.vat_percentage,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form: VatFormData, id: number) => ({
      vat_id: id,
      vat_percentage: form.vat_percentage as number,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form: VatFormData) => {
      if (
        form.vat_percentage === undefined ||
        form.vat_percentage === null ||
        form.vat_percentage === "" ||
        form.vat_percentage < 0 ||
        form.vat_percentage > 100
      ) {
        return "กรุณากรอกอัตราภาษีมูลค่าเพิ่มระหว่าง 0 ถึง 100";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบอัตราภาษีมูลค่าเพิ่มนี้?",
    entityLabel: "อัตราภาษีมูลค่าเพิ่ม",
  });

  const columns = [
    {
      header: "VAT ID",
      key: "vat_id",
      width: "20%",
    },
    {
      header: "อัตราภาษีมูลค่าเพิ่ม (%)",
      key: "vat_percentage",
      render: (item: VatItem) => `${item.vat_percentage}%`,
    },
    {
      header: "สถานะ",
      align: "center" as const,
      width: "20%",
      render: (item: VatItem) => (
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
      align: "center" as const,
      width: "120px",
      render: (item: VatItem) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.vat_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="อัตราภาษีมูลค่าเพิ่ม (%)"
              placeholder="เช่น 7"
              value={String(formData.vat_percentage ?? "")}
              onChange={(v) => updateField("vat_percentage", Number(v))}
              type="number"
              required
            />

            <div className="mt-8">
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

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา vat_id, อัตราภาษี..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: (page) => pagination.setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default VatPage;
