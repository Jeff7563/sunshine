import { useState, useMemo } from "react";
import { FaMoneyBillWave } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { LookupInput } from "@/components";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { usePdProductPrice } from "@/regionAPI/pd/pd_product_price";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color";
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size";
import { usePdProductCondition } from "@/regionAPI/pd/pd_product_condition";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style";
import type { ColumnDefinition } from "@/components";
import type {
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
} from "@/regionAPI/pd/pd_product_price";
import type { PdLookupItem } from "@/regionAPI/pd/pd_shared";

// Local types for UI
export interface PriceItem {
  id: number;
  price_config_id: number;
  condition_id: number;
  cond_name: string;
  brand_id: number;
  model_id: number;
  design_id: number;
  color_id: number;
  size_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark?: string;
  is_active: boolean;
}

export interface PriceFormData {
  condition_id: number | "";
  cond_name: string;
  brand_id: number | "";
  model_id: number | "";
  design_id: number | "";
  color_id: number | "";
  size_id: number | "";
  cost_exclude_vat: number | "";
  sale_include_vat: number | "";
  remark: string;
  is_active: boolean;
  product_type_id?: number | "";
}

const INITIAL_PRICE_FORM: PriceFormData = {
  condition_id: "",
  cond_name: "",
  brand_id: "",
  model_id: "",
  design_id: "",
  color_id: "",
  size_id: "",
  cost_exclude_vat: "",
  sale_include_vat: "",
  remark: "",
  is_active: true,
  product_type_id: "",
};

// Lookup item types for type casting
interface BrandLookupItem {
  brand_id: number;
  brand_name: string;
}

interface ModelLookupItem {
  model_id: number;
  model_name: string;
}

interface DesignLookupItem {
  design_id: number;
  design_name: string;
}

interface ColorLookupItem {
  color_id: number;
  color_name: string;
}

interface SizeLookupItem {
  size_id: number;
  size_cc: string;
}

interface ConditionLookupItem {
  cond_id: number;
  cond_name: string;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("th-TH").format(price);

const toInputValue = (value: number | "") => (value !== "" ? String(value) : "");
const toNumberOrEmpty = (value: string): number | "" =>
  value !== "" ? Number(value) : "";

const getDisplayValue = <T extends Record<string, unknown>>(
  value: number | "",
  data: T[],
  idKey: string,
  nameKey: string,
) => {
  if (value === "") return "";
  const selected = data.find((item) => Number(item[idKey] ?? 0) === value);
  if (!selected) return String(value);
  return ` ${String(selected[nameKey] ?? "")}`;
};

// Convert API record to UI item
const mapApiRecordToPriceItem = (
  record: PdProductPriceRecord,
  conditions: ConditionLookupItem[],
): PriceItem & { product_type_id?: number } => {
  const condition = conditions.find((c) => c.cond_id === record.condition_id);
  return {
    id: record.price_id,
    price_config_id: record.price_id,
    condition_id: record.condition_id || 0,
    cond_name: condition?.cond_name || String(record.condition_id || ""),
    brand_id: record.brand_id || 0,
    model_id: record.model_id || 0,
    design_id: record.design_style_id || 0,
    color_id: record.color_id || 0,
    size_id: record.size_id || 0,
    cost_exclude_vat: record.cost_price_ex_vat,
    sale_include_vat: record.retail_price_inc_vat,
    remark: record.remark,
    is_active: record.is_active ?? true,
    product_type_id: record.product_type_id,
  };
};

// Convert form data to API payload
const mapFormDataToApiPayload = (
  form: PriceFormData,
): PdProductPriceUpsertPayload => ({
  product_type_id: form.product_type_id || 1,
  condition_id: form.condition_id !== "" ? form.condition_id : null,
  brand_id: form.brand_id !== "" ? form.brand_id : null,
  model_id: form.model_id !== "" ? form.model_id : null,
  design_style_id: form.design_id !== "" ? form.design_id : null,
  color_id: form.color_id !== "" ? form.color_id : null,
  size_id: form.size_id !== "" ? form.size_id : null,
  cost_price_ex_vat: form.cost_exclude_vat !== "" ? form.cost_exclude_vat : 0,
  retail_price_inc_vat:
    form.sale_include_vat !== "" ? form.sale_include_vat : 0,
  remark: form.remark,
  is_active: form.is_active,
});

interface PriceSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
  isWizard?: boolean;
}

const PriceSetup = ({ hideTable, hideForm, isWizard = false }: PriceSetupProps) => {
  // Main data hook
  const {
    data: apiData,
    createPrice,
    updatePrice,
    deletePrice,
  } = usePdProductPrice();

  // Lookup data hooks
  const { data: brandData = [] } = usePdProductBrand();
  const { data: modelData = [] } = usePdProductModel();
  const { data: colorData = [] } = usePdProductColor();
  const { data: sizeData = [] } = usePdProductSize();
  const { data: conditionData = [] } = usePdProductCondition();
  const { data: designData = [] } = usePdProductDesignStyle();

  // Transform lookup data to format needed by LookupInput (memoized)
  const brandLookup = useMemo(
    () =>
      brandData.map((b: PdLookupItem) => ({
        id: b.id,
        name: b.name,
        brand_id: b.id,
        brand_name: b.name,
        is_active: b.is_active,
      })),
    [brandData],
  );

  const modelLookup = useMemo(
    () =>
      modelData.map((m: PdLookupItem) => ({
        id: m.id,
        name: m.name,
        model_id: m.id,
        model_name: m.name,
        is_active: m.is_active,
      })),
    [modelData],
  );

  const colorLookup = useMemo(
    () =>
      colorData.map((c: PdLookupItem) => ({
        id: c.id,
        name: c.name,
        color_id: c.id,
        color_name: c.name,
        is_active: c.is_active,
      })),
    [colorData],
  );

  const sizeLookup = useMemo(
    () =>
      sizeData.map((s: PdLookupItem) => ({
        id: s.id,
        name: s.name,
        size_id: s.id,
        size_cc: s.name,
      })),
    [sizeData],
  );

  const conditionLookup = useMemo(
    () =>
      conditionData.map((c: PdLookupItem) => ({
        id: c.id,
        name: c.name,
        cond_id: c.id,
        cond_name: c.name,
        is_active: c.is_active,
      })),
    [conditionData],
  );

  const designLookup = useMemo(
    () =>
      designData.map((d: PdLookupItem) => ({
        id: d.id,
        name: d.name,
        design_id: d.id,
        design_name: d.name,
      })),
    [designData],
  );

  // UI State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<PriceFormData>(INITIAL_PRICE_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Map API records to UI items (memoized)
  const priceItems = useMemo(() => {
    return apiData.map((record) =>
      mapApiRecordToPriceItem(record, conditionLookup),
    );
  }, [apiData, conditionLookup]);

  // Filter items based on search term (memoized)
  const filteredItems = useMemo(() => {
    return priceItems.filter((item) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        String(item.price_config_id).includes(searchLower) ||
        item.cond_name?.toLowerCase().includes(searchLower) ||
        String(item.brand_id).includes(searchLower) ||
        String(item.model_id).includes(searchLower) ||
        String(item.design_id).includes(searchLower) ||
        String(item.color_id).includes(searchLower) ||
        String(item.size_id).includes(searchLower) ||
        item.remark?.toLowerCase().includes(searchLower)
      );
    });
  }, [priceItems, searchTerm]);

  // Pagination
  const pageSize = 10;
  const totalItems = filteredItems.length;
  const startIndex = (currentPage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  // Reset form
  const resetForm = () => {
    setFormData(INITIAL_PRICE_FORM);
    setEditingId(null);
    setSubmitError(null);
  };

  // Handle edit
  const handleEdit = (item: PriceItem & { product_type_id?: number }) => {
    setFormData({
      condition_id: item.condition_id || "",
      cond_name: String(item.cond_name),
      brand_id: item.brand_id || "",
      model_id: item.model_id || "",
      design_id: item.design_id || "",
      color_id: item.color_id || "",
      size_id: item.size_id || "",
      cost_exclude_vat: item.cost_exclude_vat || "",
      sale_include_vat: item.sale_include_vat || "",
      remark: item.remark ?? "",
      is_active: item.is_active,
      product_type_id: item.product_type_id,
    });
    setEditingId(item.price_config_id);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าราคานี้?")) {
      try {
        await deletePrice(id);
      } catch (err) {
        console.error("Error deleting price:", err);
        alert("เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  // Handle submit
  const handleSubmit = async () => {
    // Validation
    const isInvalidId = (val: number | "") => val === "" || val === 0;
    if (
      isInvalidId(formData.condition_id) ||
      isInvalidId(formData.brand_id) ||
      isInvalidId(formData.model_id) ||
      isInvalidId(formData.design_id) ||
      isInvalidId(formData.color_id) ||
      isInvalidId(formData.size_id) ||
      formData.cost_exclude_vat === "" ||
      formData.sale_include_vat === ""
    ) {
      setSubmitError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      const payload = mapFormDataToApiPayload(formData);
      if (editingId !== null) {
        await updatePrice(editingId, payload);
      } else {
        await createPrice(payload);
      }
      resetForm();
      setCurrentPage(1);
    } catch (err) {
      console.error("Error saving price:", err);
      setSubmitError("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  // Update form field
  const updateField = <K extends keyof PriceFormData>(
    field: K,
    value: PriceFormData[K],
  ) => {
    setFormData((prev: PriceFormData) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError(null);
  };

  const columns: ColumnDefinition<PriceItem>[] = [
    {
      header: "Price Config ID",
      key: "price_config_id",
      width: "12%",
    },
    {
      header: "Condition",
      key: "cond_name",
    },
    {
      header: "Brand ID",
      key: "brand_id",
    },
    {
      header: "Model ID",
      key: "model_id",
    },
    {
      header: "Design ID",
      key: "design_id",
    },
    {
      header: "Color ID",
      key: "color_id",
    },
    {
      header: "Size ID",
      key: "size_id",
    },
    {
      header: "Cost Ex VAT",
      key: "cost_exclude_vat",
      render: (item) => formatPrice(item.cost_exclude_vat),
    },
    {
      header: "Sale Inc VAT",
      key: "sale_include_vat",
      render: (item) => formatPrice(item.sale_include_vat),
    },
    {
      header: "สถานะ",
      key: "is_active",
      align: "center",
      width: "150px",
      render: (item) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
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
          onDelete={() => handleDelete(item.price_config_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าราคามาตรฐาน"
        subtitle="จัดการข้อมูลการตั้งค่าราคามาตรฐานสินค้า"
        icon={FaMoneyBillWave}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขการตั้งค่าราคามาตรฐาน"
              : "เพิ่มการตั้งค่าราคามาตรฐานใหม่"
          }
        >
          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded">
              {submitError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <LookupInput
              label="สภาพรถ"
              placeholder="เลือกสภาพรถ..."
              value={toInputValue(formData.condition_id)}
              displayValue={getDisplayValue(
                formData.condition_id,
                conditionLookup,
                "cond_id",
                "cond_name",
              )}
              onChange={(value) =>
                updateField("condition_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "condition_id",
                  Number((item as ConditionLookupItem).cond_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "cond_id", label: "รหัสสภาพ", width: "120px" },
                { key: "cond_name", label: "ชื่อสภาพรถ" },
              ]}
              lookupData={conditionLookup}
              lookupTitle="เลือกสภาพรถ"
              required
            />
            <LookupInput
              label="ยี่ห้อ"
              placeholder="ค้นหายี่ห้อ..."
              value={toInputValue(formData.brand_id)}
              displayValue={getDisplayValue(
                formData.brand_id,
                brandLookup,
                "brand_id",
                "brand_name",
              )}
              onChange={(value) =>
                updateField("brand_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "brand_id",
                  Number((item as BrandLookupItem).brand_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "brand_id", label: "รหัสยี่ห้อ", width: "120px" },
                { key: "brand_name", label: "ชื่อยี่ห้อ" },
              ]}
              lookupData={brandLookup}
              lookupTitle="เลือกยี่ห้อ"
            />
            <LookupInput
              label="รุ่น"
              placeholder="ค้นหารุ่น..."
              value={toInputValue(formData.model_id)}
              displayValue={getDisplayValue(
                formData.model_id,
                modelLookup,
                "model_id",
                "model_name",
              )}
              onChange={(value) =>
                updateField("model_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "model_id",
                  Number((item as ModelLookupItem).model_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "model_id", label: "รหัสรุ่น", width: "120px" },
                { key: "model_name", label: "ชื่อรุ่น" },
              ]}
              lookupData={modelLookup}
              lookupTitle="เลือกรุ่น"
            />
            <LookupInput
              label="สไตล์"
              placeholder="ค้นหาสไตล์..."
              value={toInputValue(formData.design_id)}
              displayValue={getDisplayValue(
                formData.design_id,
                designLookup,
                "design_id",
                "design_name",
              )}
              onChange={(value) =>
                updateField("design_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "design_id",
                  Number((item as DesignLookupItem).design_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "design_id", label: "รหัสสไตล์", width: "120px" },
                { key: "design_name", label: "ชื่อสไตล์" },
              ]}
              lookupData={designLookup}
              lookupTitle="เลือกสไตล์"
            />
            <LookupInput
              label="สี"
              placeholder="ค้นหาสี..."
              value={toInputValue(formData.color_id)}
              displayValue={getDisplayValue(
                formData.color_id,
                colorLookup,
                "color_id",
                "color_name",
              )}
              onChange={(value) =>
                updateField("color_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "color_id",
                  Number((item as ColorLookupItem).color_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "color_id", label: "รหัสสี", width: "120px" },
                { key: "color_name", label: "ชื่อสี" },
              ]}
              lookupData={colorLookup}
              lookupTitle="เลือกสี"
            />
            <LookupInput
              label="ขนาด (ซีซี)"
              placeholder="ค้นหาขนาด..."
              value={toInputValue(formData.size_id)}
              displayValue={getDisplayValue(
                formData.size_id,
                sizeLookup,
                "size_id",
                "size_cc",
              )}
              onChange={(value) =>
                updateField("size_id", toNumberOrEmpty(value))
              }
              onSelect={(item) =>
                updateField(
                  "size_id",
                  Number((item as SizeLookupItem).size_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "size_id", label: "รหัสขนาด", width: "120px" },
                { key: "size_cc", label: "ขนาด (ซีซี)" },
              ]}
              lookupData={sizeLookup}
              lookupTitle="เลือกขนาด"
            />
            <FormInput
              label="ราคาทุน (ไม่รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.cost_exclude_vat}
              onChange={(v) =>
                updateField("cost_exclude_vat", toNumberOrEmpty(v as string))
              }
              required
            />
            <FormInput
              label="ราคาขาย (รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.sale_include_vat}
              onChange={(v) =>
                updateField("sale_include_vat", toNumberOrEmpty(v as string))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={formData.remark}
              onChange={(v) => updateField("remark", v as string)}
            />
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active ?? true}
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

      {!hideTable && (
        <DashboardMainTable<PriceItem>
          title="รายการตั้งค่าราคากลาง"
          subtitle="ข้อมูลราคากลางทั้งหมด"
          icon={FaMoneyBillWave}
          columns={columns}
          data={pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Price Config ID, เงื่อนไข, ยี่ห้อ, รุ่น..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มราคามาตรฐานใหม่"
                />
              )}
            </>
          }
          pagination={{
            currentPage,
            totalItems,
            pageSize,
            onPageChange: setCurrentPage,
            onPageSizeChange: () => {},
            pageSizeOptions: [10, 20, 50],
          }}
        />
      )}

    </div>
  );
};

export default PriceSetup;
