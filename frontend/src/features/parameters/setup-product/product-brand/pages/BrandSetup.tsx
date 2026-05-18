import { FaPencil } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupAddButton from "../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import ActionButtons from "../../../shared/components/ActionButtons";
import type { BrandItem, BrandFormData } from "../types";
import { MOCK_BRANDS } from "../../../../../mocks";
const BRAND_INITIAL_FORM = { brand_name: "", remark: "", is_active: true };
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

// ─── Component ────────────────────────────────────────────────────────────────

const BrandSetup = () => {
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
  } = useSetupCrud<BrandItem, BrandFormData>({
    initialData: MOCK_BRANDS as any,
    initialForm: BRAND_INITIAL_FORM,
    searchFields: ["brand_id", "brand_name", "remark"],
    toFormData: (item) => ({
      brand_name: item.brand_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: id,
      brand_name: form.brand_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.brand_name) return "กรุณากรอกชื่อยี่ห้อสินค้า";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบยี่ห้อสินค้านี้?",
    entityLabel: "ยี่ห้อสินค้า",
  });

  const columns: ColumnDefinition<BrandItem>[] = [
    {
      header: "รหัสสินค้า",
      key: "brand_id",
    },
    {
      header: "ชื่อยี่ห้อสินค้า",
      key: "brand_name",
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
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "เปิด" : "ปิด"}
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
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ยี่ห้อสินค้า"
        subtitle="จัดการข้อมูลยี่ห้อสินค้าที่ใช้ในระบบ"
        icon={FaPencil}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อยี่ห้อสินค้า"
              placeholder="เช่น Honda"
              value={formData.brand_name}
              onChange={(v) => updateField("brand_name", v as string)}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับยี่ห้อสินค้านี้..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
                type="textarea"
                rows={2}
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

      <DashboardMainTable<BrandItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ยี่ห้อสินค้า"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as BrandItem[]}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสสินค้า, ชื่อยี่ห้อ, หมายเหตุ..."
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

export default BrandSetup;
