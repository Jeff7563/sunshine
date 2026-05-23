import { FaPencil } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import ActionButtons from "../../../shared/components/ActionButtons";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import type { BrandItem, BrandFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const BRAND_INITIAL_FORM = { brand_name: "", remark: "", is_active: true };

// --- Component ----------------------------------------------------------------

const BrandSetup = () => {
  const {
    data: brandRows,
    createBrand,
    updateBrand,
    deleteBrand,
    refetch,
  } = usePdProductBrand();

  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleEdit,
    resetForm,
  } = useSetupCrud<BrandItem, BrandFormData>({
    initialData: brandRows.map((row) => ({
      id: row.id,
      brand_id: row.id,
      brand_name: row.name,
      remark: "",
      is_active: true,
    })),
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
      if (!form.brand_name) return "กรุณาระบุชื่อแบรนด์";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "แบรนด์",
  });

  const handleSubmit = async () => {
    const payload: PdProductBrandUpsertPayload = {
      name: formData.brand_name,
      remark: formData.remark || undefined,
      is_active: formData.is_active,
    };

    try {
      if (editingId !== null) {
        await updateBrand(editingId, payload);
      } else {
        await createBrand(payload);
      }
      await refetch();
      resetForm();
    } catch (error) {
      console.error("Failed to save brand:", error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteBrand(id);
      await refetch();
    } catch (error) {
      console.error("Failed to delete brand:", error);
    }
  };

  const columns: ColumnDefinition<BrandItem>[] = [
    {
      header: "รหัสแบรนด์",
      key: "brand_id",
    },
    {
      header: "ชื่อแบรนด์",
      key: "brand_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item: BrandItem) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item: BrandItem) => (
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
      render: (item: BrandItem) => (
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
        subtitle="จัดการข้อมูลยี่ห้อสินค้า"
        icon={FaPencil}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null ? "แก้ไขข้อมูลแบรนด์" : "เพิ่มข้อมูลแบรนด์ใหม่"
          }
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="ชื่อแบรนด์"
                placeholder="เช่น Honda"
                value={formData.brand_name}
                onChange={(v) => updateField("brand_name", v as string)}
                required
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ / เพิ่มเติม"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับแบรนด์สินค้า..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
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

      <DashboardMainTable<BrandItem>
        title="รายการข้อมูลยี่ห้อสินค้าทั้งหมด"
        subtitle="ยี่ห้อสินค้า"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as BrandItem[]}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา รหัสแบรนด์, ชื่อแบรนด์, หมายเหตุ..."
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

export default BrandSetup;
