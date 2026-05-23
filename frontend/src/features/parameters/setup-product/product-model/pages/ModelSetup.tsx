import { FaSitemap } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import LookupInput from "../../../../../components/LookupInput";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import { usePdProductModel } from "@/regionAPI/pd";
import type { ModelItem, ModelFormData } from "../types";
const MODEL_INITIAL_FORM: ModelFormData = {
  model_name: "",
  secondary_model_name: "",
  brand_id: 0,
  remark: "",
  model_year: new Date().getFullYear(),
  is_active: true,
};
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

type BrandLookupItem = {
  brand_id: number;
  brand_name: string;
};

const brandLookupData: BrandLookupItem[] = [];

const getBrandDisplay = (brandId: number) => {
  if (!brandId) return "";
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return `${selected.brand_id} - ${selected.brand_name}`;
};

const ModelSetup = () => {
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
  } = useSetupCrud<ModelItem, ModelFormData>({
    initialData: [],
    initialForm: MODEL_INITIAL_FORM,
    idField: "model_id",
    searchFields: [
      "model_id",
      "model_name",
      "secondary_model_name",
      "brand_id",
      "remark",
      "model_year",
    ],
    toFormData: (item) => ({
      model_name: item.model_name,
      secondary_model_name: item.secondary_model_name ?? "",
      brand_id: item.brand_id,
      remark: item.remark ?? "",
      model_year: item.model_year ?? new Date().getFullYear(),
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      model_id: id,
      model_name: form.model_name,
      secondary_model_name: form.secondary_model_name,
      brand_id: form.brand_id,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)
        ?.brand_name,
      remark: form.remark,
      model_year: form.model_year,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.model_name || !form.brand_id)
        return "กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้านี้?",
    entityLabel: "รุ่นสินค้าหลัก",
    // NOTE: hook will use modalApi when configured internally; if it defaults to ui mode, this still fixes errors
  });

  const { data: modelRows } = usePdProductModel();

  useEffect(() => {
    setItems(
      modelRows.map((row) => ({
        model_id: row.id,
        model_name: row.name,
        secondary_model_name: "",
        brand_id: 0,
        remark: "",
        model_year: new Date().getFullYear(),
        is_active: true,
      })),
    );
  }, [modelRows, setItems]);

  const columns: ColumnDefinition<ModelItem>[] = [
    {
      header: "Model ID",
      key: "model_id",
      width: "12%",
    },
    {
      header: "Model Name",
      key: "model_name",
    },
    {
      header: "Secondary Model Name",
      key: "secondary_model_name",
      render: (item) => item.secondary_model_name || "-",
    },
    {
      header: "Brand ID",
      key: "brand_id",
      render: (item) => getBrandDisplay(item.brand_id),
    },
    {
      header: "Remark",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "Model Year",
      key: "model_year",
      render: (item) => item.model_year || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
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
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.model_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รุ่นสินค้าหลัก"
        subtitle="จัดการข้อมูลรุ่นสินค้าหลัก"
        icon={FaSitemap}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="ชื่อรุ่นหลัก"
              placeholder="เช่น CB150R"
              value={formData.model_name}
              onChange={(v) => updateField("model_name", v as string)}
              required
            />

            <LookupInput
              label="ยี่ห้อสินค้า"
              placeholder="เลือกยี่ห้อ..."
              value={formData.brand_id ? String(formData.brand_id) : ""}
              displayValue={getBrandDisplay(formData.brand_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("brand_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField("brand_id", Number(item.brand_id ?? 0))
              }
              lookupColumns={[
                { key: "brand_id", label: "Brand ID", width: "30%" },
                { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
              ]}
              lookupData={
                brandLookupData as unknown as Record<string, unknown>[]
              }
              lookupTitle="เลือกยี่ห้อสินค้า"
              required
            />

            <FormInput
              label="ชื่อรุ่นรอง"
              placeholder="เช่น CB150R Streetfire"
              value={formData.secondary_model_name}
              onChange={(v) => updateField("secondary_model_name", v as string)}
            />

            <FormInput
              label="รุ่นปี"
              placeholder="เช่น 2024"
              value={String(formData.model_year ?? "")}
              onChange={(value) => {
                const parsed = Number(value);
                updateField(
                  "model_year",
                  Number.isNaN(parsed) ? new Date().getFullYear() : parsed,
                );
              }}
            />

            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้านี้..."
                value={formData.remark}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("remark", v as string)}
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

      <DashboardMainTable<any>
        title="รายการรุ่นสินค้าหลักทั้งหมด"
        subtitle="จัดการข้อมูลรุ่นสินค้าหลัก"
        icon={FaSitemap}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา model_id, model_name, brand_id..."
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

export default ModelSetup;
