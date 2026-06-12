import { FaMoneyBillTrendUp } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput } from "@/components";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type {
  StandardPriceChangeItem,
  StandardPriceChangeFormData,
  LookupBrandItem,
  LookupModelItem,
  LookupDesignItem,
  LookupColorItem,
} from "../types";

import type { ColumnDefinition } from "@/components";
import { DatePicker } from "@/components/forms";

const STANDARD_PRICE_CHANGE_INITIAL_FORM: StandardPriceChangeFormData = {
  brand_id: "",
  model_id: "",
  design_id: "",
  color_id: "",
  old_price: "",
  new_price: "",
  change_date:
    new Date().toISOString().split("T")[0] ??
    new Date().toISOString().split("T")[0] ??
    "",
  remark: "",
  is_active: true,
};


// Mock lookup data - ในการใช้งานจริงจะดึงจาก API
const brandLookupData: LookupBrandItem[] = [];
const modelLookupData: LookupModelItem[] = [];
const designLookupData: LookupDesignItem[] = [];
const colorLookupData: LookupColorItem[] = [];

const getBrandDisplay = (brandId: number | "") => {
  if (brandId === "") return "";
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return `${selected.brand_id} - ${selected.brand_name}`;
};

const getModelDisplay = (modelId: number | "") => {
  if (modelId === "") return "";
  const selected = modelLookupData.find((item) => item.model_id === modelId);
  if (!selected) return String(modelId);
  return `${selected.model_id} - ${selected.model_name}`;
};

const getDesignDisplay = (designId: number | "") => {
  if (designId === "") return "";
  const selected = designLookupData.find((item) => item.design_id === designId);
  if (!selected) return String(designId);
  return `${selected.design_id} - ${selected.design_name}`;
};

const getColorDisplay = (colorId: number | "") => {
  if (colorId === "") return "";
  const selected = colorLookupData.find((item) => item.color_id === colorId);
  if (!selected) return String(colorId);
  return `${selected.color_id} - ${selected.color_name}`;
};

interface StandardPriceChangeProps {
  hideTable?: boolean;
  hideForm?: boolean;
  isWizard?: boolean;
}

const StandardPriceChange = ({
  hideTable,
  hideForm,
  isWizard = false,
}: StandardPriceChangeProps) => {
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
  } = useSetupCrud<StandardPriceChangeItem, StandardPriceChangeFormData>({
    initialData: [],
    initialForm: STANDARD_PRICE_CHANGE_INITIAL_FORM,
    idField: "id",
    searchFields: [
      "id",
      "brand_id",
      "model_id",
      "design_id",
      "color_id",
      "old_price",
      "new_price",
      "remark",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      design_id: item.design_id,
      color_id: item.color_id,
      old_price: item.old_price || "",
      new_price: item.new_price || "",
      change_date:
        item.change_date ?? new Date().toISOString().split("T")[0] ?? "",
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: form.brand_id || 0,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)
        ?.brand_name,
      model_id: form.model_id || 0,
      model_name: modelLookupData.find((m) => m.model_id === form.model_id)
        ?.model_name,
      design_id: form.design_id || 0,
      design_name: designLookupData.find((d) => d.design_id === form.design_id)
        ?.design_name,
      color_id: form.color_id || 0,
      color_name: colorLookupData.find((c) => c.color_id === form.color_id)
        ?.color_name,
      old_price: form.old_price === "" ? 0 : form.old_price,
      new_price: form.new_price === "" ? 0 : form.new_price,
      change_date: form.change_date,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (
        form.brand_id === "" ||
        form.model_id === "" ||
        form.design_id === "" ||
        form.color_id === ""
      ) {
        return "กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี";
      }
      if (form.new_price === "" || form.new_price <= 0) {
        return "กรุณาระบุราคาใหม่";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบการเปลี่ยนราคามาตรฐานนี้?",
    entityLabel: "การเปลี่ยนราคามาตรฐาน",
  });

  const columns: ColumnDefinition<StandardPriceChangeItem>[] = [
    {
      header: "ID",
      key: "id",
      width: "8%",
    },
    {
      header: "ยี่ห้อ",
      key: "brand_name",
      render: (item) => getBrandDisplay(item.brand_id),
      width: "18%",
    },
    {
      header: "รุ่น",
      key: "model_name",
      render: (item) => getModelDisplay(item.model_id),
      width: "18%",
    },
    {
      header: "แบบ",
      key: "design_name",
      render: (item) => getDesignDisplay(item.design_id),
      width: "15%",
    },
    {
      header: "สี",
      key: "color_name",
      render: (item) => getColorDisplay(item.color_id),
      width: "12%",
    },
    {
      header: "ราคาเดิม",
      key: "old_price",
      align: "right",
      render: (item) =>
        item.old_price ? item.old_price.toLocaleString("th-TH") : "-",
      width: "10%",
    },
    {
      header: "ราคาใหม่",
      key: "new_price",
      align: "right",
      render: (item) =>
        item.new_price ? item.new_price.toLocaleString("th-TH") : "-",
      width: "10%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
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
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="เปลี่ยนราคามาตรฐาน"
        icon={FaMoneyBillTrendUp}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลพื้นฐาน
            </h3>
            <div className={`grid gap-4 md:gap-6 ${isWizard ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
              <LookupInput
                label="ยี่ห้อ"
                placeholder="เลือกยี่ห้อ..."
                value={formData.brand_id ? String(formData.brand_id) : ""}
                displayValue={getBrandDisplay(formData.brand_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "brand_id",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                onSelect={(item) =>
                  updateField("brand_id", Number(item.brand_id ?? 0))
                }
                lookupColumns={[
                  { key: "brand_id", label: "Brand ID", width: "30%" },
                  { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
                ]}
                lookupData={brandLookupData as unknown as Record<string, unknown>[]}
                lookupTitle="เลือกยี่ห้อสินค้า"
                required
              />

              <LookupInput
                label="รุ่น"
                placeholder="เลือกรุ่น..."
                value={formData.model_id ? String(formData.model_id) : ""}
                displayValue={getModelDisplay(formData.model_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "model_id",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                onSelect={(item) =>
                  updateField("model_id", Number(item.model_id ?? 0))
                }
                lookupColumns={[
                  { key: "model_id", label: "Model ID", width: "30%" },
                  { key: "model_name", label: "ชื่อรุ่น", width: "70%" },
                ]}
                lookupData={modelLookupData as unknown as Record<string, unknown>[]}
                lookupTitle="เลือกรุ่นสินค้า"
                required
              />

              <LookupInput
                label="แบบ"
                placeholder="เลือกแบบ..."
                value={formData.design_id ? String(formData.design_id) : ""}
                displayValue={getDesignDisplay(formData.design_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "design_id",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                onSelect={(item) =>
                  updateField("design_id", Number(item.design_id ?? 0))
                }
                lookupColumns={[
                  { key: "design_id", label: "Design ID", width: "30%" },
                  { key: "design_name", label: "ชื่อแบบ", width: "70%" },
                ]}
                lookupData={designLookupData as unknown as Record<string, unknown>[]}
                lookupTitle="เลือกแบบสินค้า"
                required
              />

              <LookupInput
                label="สี"
                placeholder="เลือกสี..."
                value={formData.color_id ? String(formData.color_id) : ""}
                displayValue={getColorDisplay(formData.color_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "color_id",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                onSelect={(item) =>
                  updateField("color_id", Number(item.color_id ?? 0))
                }
                lookupColumns={[
                  { key: "color_id", label: "Color ID", width: "30%" },
                  { key: "color_name", label: "ชื่อสี", width: "70%" },
                ]}
                lookupData={colorLookupData as unknown as Record<string, unknown>[]}
                lookupTitle="เลือกสีสินค้า"
                required
              />
            </div>
          </div>

          <div className="mb-6 pb-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              ข้อมูลราคา
            </h3>
            <div className={`grid gap-4 md:gap-6 ${isWizard ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
              <FormInput
                label="ราคาเดิม"
                placeholder="ระบุราคาเดิม..."
                value={formData.old_price}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "old_price",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                type="number"
                allowDigitsOnly
              />

              <FormInput
                label="ราคาใหม่"
                placeholder="ระบุราคาใหม่..."
                value={formData.new_price}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "new_price",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                type="number"
                allowDigitsOnly
                required
              />

              <DatePicker
                label="วันที่เปลี่ยนราคา"
                value={formData.change_date}
                onChange={(value) => updateField("change_date", value as string)}
                required
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-orange-500 rounded-full"></span>
              หมายเหตุและสถานะ
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end w-full max-w-2xl">
              <div className="md:col-span-2">
                <FormInput
                  label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                  placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการเปลี่ยนราคา..."
                  value={formData.remark}
                  onChange={(v) => updateField("remark", v as string)}
                />
              </div>

              <div className="flex items-center h-11 w-max">
                <IsActive
                  value={formData.is_active ?? true}
                  onChange={(v) => updateField("is_active", v)}
                />
              </div>
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<any>
          title="เปลี่ยนราคามาตรฐาน"
          subtitle="จัดการเปลี่ยนราคามาตรฐาน"
          icon={FaMoneyBillTrendUp}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา brand, model, design, color..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มรายการเปลี่ยนราคาใหม่"
                />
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

export default StandardPriceChange;
