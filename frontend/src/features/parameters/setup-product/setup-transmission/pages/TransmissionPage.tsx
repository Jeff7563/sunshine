import { FaCar } from "react-icons/fa6";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput } from "@/components";
import SegmentedControl from "@/components/forms/SegmentedControl";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";

// ─── Types ─────────────────────────────────────────────────────────────

export interface TransmissionItem {
  id?: number;
  transmission_id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  transmission_type: "manual" | "automatic";
  isActive?: boolean;
  is_active: boolean;
}

export interface TransmissionFormData {
  brand_id: number;
  model_id: number;
  transmission_type: "manual" | "automatic";
  is_active: boolean;
}

// ─── Initial Form Data ───────────────────────────────────────────────────

const TRANSMISSION_INITIAL_FORM: TransmissionFormData = {
  brand_id: 0,
  model_id: 0,
  transmission_type: "manual",
  is_active: true,
};

// ─── Lookup Data Types ──────────────────────────────────────────────────

type BrandLookupItem = {
  brand_id: number;
  brand_name: string;
};

type ModelLookupItem = {
  model_id: number;
  model_name: string;
};

// ─── Mock Data (Replace with API) ───────────────────────────────────────

const brandLookupData: BrandLookupItem[] = [
  { brand_id: 1, brand_name: "HONDA" },
  { brand_id: 2, brand_name: "YAMAHA" },
  { brand_id: 3, brand_name: "KAWASAKI" },
  { brand_id: 4, brand_name: "SUZUKI" },
];

const modelLookupData: ModelLookupItem[] = [
  { model_id: 1, model_name: "Click125i" },
  { model_id: 2, model_name: "PCX160" },
  { model_id: 3, model_name: "NMAX155" },
  { model_id: 4, model_name: "Fino" },
  { model_id: 5, model_name: "Ninja 250" },
];

const initialData: TransmissionItem[] = [
  {
    transmission_id: 1,
    brand_id: 1,
    brand_name: "HONDA",
    model_id: 1,
    model_name: "Click125i",
    transmission_type: "automatic",
    is_active: true,
  },
  {
    transmission_id: 2,
    brand_id: 2,
    brand_name: "YAMAHA",
    model_id: 3,
    model_name: "NMAX155",
    transmission_type: "automatic",
    is_active: true,
  },
];

// ─── Helper Functions ───────────────────────────────────────────────────

const getBrandDisplay = (brandId: number) => {
  if (!brandId) return "";
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return ` ${selected.brand_name}`;
};

const getModelDisplay = (modelId: number) => {
  if (!modelId) return "";
  const selected = modelLookupData.find((item) => item.model_id === modelId);
  if (!selected) return String(modelId);
  return ` ${selected.model_name}`;
};

const getTransmissionTypeDisplay = (type: "manual" | "automatic") => {
  return type === "manual" ? "เกียร์" : "ออโต้";
};

// ─── Component ──────────────────────────────────────────────────────────

interface TransmissionPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const TransmissionPage = ({ hideTable = false, hideForm = false }: TransmissionPageProps) => {
  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<TransmissionItem, TransmissionFormData>({
    initialData,
    initialForm: TRANSMISSION_INITIAL_FORM,
    idField: "transmission_id",
    searchFields: [
      "brand_id",
      "brand_name",
      "model_id",
      "model_name",
      "transmission_type",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      transmission_type: item.transmission_type,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      transmission_id: id,
      brand_id: form.brand_id,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)
        ?.brand_name,
      model_id: form.model_id,
      model_name: modelLookupData.find((m) => m.model_id === form.model_id)
        ?.model_name,
      transmission_type: form.transmission_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.brand_id || !form.model_id)
        return "กรุณาเลือกยี่ห้อรถและรุ่นรถ";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบข้อมูลระบบเกียร์/ออโต้นี้?",
    entityLabel: "ข้อมูลระบบเกียร์/ออโต้",
  });

  const columns: ColumnDefinition<TransmissionItem>[] = [
    {
      header: "รหัส",
      key: "transmission_id",
      width: "10%",
    },
    {
      header: "ยี่ห้อรถ",
      key: "brand_name",
      width: "25%",
      render: (item) => item.brand_name || "-",
    },
    {
      header: "รุ่นรถ",
      key: "model_name",
      width: "30%",
      render: (item) => item.model_name || "-",
    },
    {
      header: "ประเภทระบบ",
      key: "transmission_type",
      width: "20%",
      render: (item) => getTransmissionTypeDisplay(item.transmission_type),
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
      width: "80px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.transmission_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าระบบเกียร์/ออโต้"
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <LookupInput
              label="ยี่ห้อรถ"
              placeholder="เลือกยี่ห้อรถ..."
              value={formData.brand_id ? String(formData.brand_id) : ""}
              displayValue={getBrandDisplay(formData.brand_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("brand_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField(
                  "brand_id",
                  Number((item as BrandLookupItem).brand_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "brand_id", label: "รหัสยี่ห้อ", width: "30%" },
                { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
              ]}
              lookupData={
                brandLookupData as unknown as Record<string, unknown>[]
              }
              lookupTitle="เลือกยี่ห้อรถ"
              required
            />

            <LookupInput
              label="รุ่นรถ"
              placeholder="เลือกรุ่นรถ..."
              value={formData.model_id ? String(formData.model_id) : ""}
              displayValue={getModelDisplay(formData.model_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("model_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField(
                  "model_id",
                  Number((item as ModelLookupItem).model_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "model_id", label: "รหัสรุ่น", width: "30%" },
                { key: "model_name", label: "ชื่อรุ่น", width: "70%" },
              ]}
              lookupData={
                modelLookupData as unknown as Record<string, unknown>[]
              }
              lookupTitle="เลือกรุ่นรถ"
              required
            />

            <SegmentedControl
              label="ประเภทระบบเกียร์"
              options={[
                { label: "เกียร์ (Manual)", value: "manual" },
                { label: "ออโต้ (Automatic)", value: "automatic" },
              ]}
              value={formData.transmission_type}
              onChange={(value) =>
                updateField(
                  "transmission_type",
                  value as "manual" | "automatic",
                )
              }
              required
            />

            <div className="mt-4">
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<TransmissionItem>
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle="ตั้งค่าระบบเกียร์/ออโต้"
          icon={FaCar}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหายี่ห้อ, รุ่น..."
              />
              {editingId !== null && (
                <SetupAddButton onClick={resetForm} label="เพิ่มระบบเกียร์ใหม่" />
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
      )}
    </div>
  );
};

export default TransmissionPage;
