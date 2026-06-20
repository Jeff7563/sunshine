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
import { InlineCreateSelect } from "@/components/forms";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { usePdProductPrice } from "@/regionAPI/pd/pd_product_price";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color";
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size";
import { usePdProductCondition } from "@/regionAPI/pd/pd_product_condition";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style";
import { usePdProductGrade } from "@/regionAPI/pd/pd_product_grade/hook";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import type { ColumnDefinition } from "@/components";
import type {
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
} from "@/regionAPI/pd/pd_product_price";
import type { PdLookupItem } from "@/regionAPI/pd/pd_shared";
import { Alert } from "@/utils/sweetalert";
import {
  ProductTypeModal,
  BrandModal,
  ModelModal,
  ColorModal,
  GradeModal,
  ConditionModal,
  SizeModal,
  DesignStyleModal,
} from "../components";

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
  grade_id: number;
  cost_exclude_vat: number;
  sale_include_vat: number;
  remark?: string;
  is_active: boolean;
  product_type_id: number;
}

export interface PriceFormData {
  condition_id: number | "";
  cond_name: string;
  brand_id: number | "";
  model_id: number | "";
  design_id: number | "";
  color_id: number | "";
  size_id: number | "";
  grade_id: number | "";
  cost_exclude_vat: number | "";
  sale_include_vat: number | "";
  remark: string;
  is_active: boolean;
  product_type_id: number | "";
}

const INITIAL_PRICE_FORM: PriceFormData = {
  condition_id: "",
  cond_name: "",
  brand_id: "",
  model_id: "",
  design_id: "",
  color_id: "",
  size_id: "",
  grade_id: "",
  cost_exclude_vat: "",
  sale_include_vat: "",
  remark: "",
  is_active: true,
  product_type_id: "",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("th-TH").format(price);

// Convert API record to UI item
const mapApiRecordToPriceItem = (
  record: PdProductPriceRecord,
  conditions: PdLookupItem[],
): PriceItem => {
  const condition = conditions.find((c) => c.id === record.condition_id);
  return {
    id: record.price_id,
    price_config_id: record.price_id,
    condition_id: record.condition_id || 0,
    cond_name: condition?.name || String(record.condition_id || ""),
    brand_id: record.brand_id || 0,
    model_id: record.model_id || 0,
    design_id: record.design_style_id || 0,
    color_id: record.color_id || 0,
    size_id: record.size_id || 0,
    grade_id: record.grade_id || 0,
    cost_exclude_vat: record.cost_price_ex_vat,
    sale_include_vat: record.retail_price_inc_vat,
    remark: record.remark,
    is_active: record.is_active ?? true,
    product_type_id: record.product_type_id || 0,
  };
};

// Convert form data to API payload
const mapFormDataToApiPayload = (
  form: PriceFormData,
): PdProductPriceUpsertPayload => ({
  product_type_id: form.product_type_id !== "" ? form.product_type_id : 1,
  condition_id: form.condition_id !== "" ? form.condition_id : null,
  brand_id: form.brand_id !== "" ? form.brand_id : null,
  model_id: form.model_id !== "" ? form.model_id : null,
  design_style_id: form.design_id !== "" ? form.design_id : null,
  color_id: form.color_id !== "" ? form.color_id : null,
  size_id: form.size_id !== "" ? form.size_id : null,
  grade_id: form.grade_id !== "" ? form.grade_id : null,
  cost_price_ex_vat: form.cost_exclude_vat as number,
  retail_price_inc_vat: form.sale_include_vat as number,
  remark: form.remark,
  is_active: form.is_active,
});

interface PriceSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
  isWizard?: boolean;
}

const PriceSetup = ({ hideTable, hideForm = false }: PriceSetupProps) => {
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
  const { data: gradeData = [] } = usePdProductGrade();
  const { data: productTypeData = [] } = usePdProductType();

  // Transform lookup data for Select components
  const brandOptions = useMemo(
    () => brandData.filter(b => b.is_active !== false).map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );
  const modelOptions = useMemo(
    () => modelData.filter(m => m.is_active !== false).map((m) => ({ value: m.id, label: m.name })),
    [modelData],
  );
  const colorOptions = useMemo(
    () => colorData.filter(c => c.is_active !== false).map((c) => ({ value: c.id, label: c.name })),
    [colorData],
  );
  const sizeOptions = useMemo(
    () => sizeData.filter(s => s.is_active !== false).map((s) => ({ value: s.id, label: s.name })),
    [sizeData],
  );
  const conditionOptions = useMemo(
    () => conditionData.filter(c => c.is_active !== false).map((c) => ({ value: c.id, label: c.name })),
    [conditionData],
  );
  const designOptions = useMemo(
    () => designData.filter(d => d.is_active !== false).map((d) => ({ value: d.id, label: d.name })),
    [designData],
  );
  const gradeOptions = useMemo(
    () => gradeData.filter(g => g.is_active !== false).map((g) => ({ value: g.id, label: g.name })),
    [gradeData],
  );
  const productTypeOptions = useMemo(
    () =>
      productTypeData.filter(t => t.is_active !== false).map((t) => ({
        value: t.category_id,
        label: t.category_name,
      })),
    [productTypeData],
  );

  // UI State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<PriceFormData>(INITIAL_PRICE_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Modals state
  const [productTypeModal, setProductTypeModal] = useState({ isOpen: false, initialName: "" });
  const [brandModal, setBrandModal] = useState({ isOpen: false, initialName: "" });
  const [modelModal, setModelModal] = useState({ isOpen: false, initialName: "" });
  const [colorModal, setColorModal] = useState({ isOpen: false, initialName: "" });
  const [gradeModal, setGradeModal] = useState({ isOpen: false, initialName: "" });
  const [conditionModal, setConditionModal] = useState({ isOpen: false, initialName: "" });
  const [sizeModal, setSizeModal] = useState({ isOpen: false, initialName: "" });
  const [designStyleModal, setDesignStyleModal] = useState({ isOpen: false, initialName: "" });

  // Map API records to UI items (memoized)
  const priceItems = useMemo(() => {
    return apiData.map((record) =>
      mapApiRecordToPriceItem(record, conditionData),
    );
  }, [apiData, conditionData]);

  // Filter items based on search term (memoized)
  const filteredItems = useMemo(() => {
    return priceItems.filter((item) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        String(item.price_config_id).includes(searchLower) ||
        item.cond_name?.toLowerCase().includes(searchLower) ||
        String(item.remark || "")
          .toLowerCase()
          .includes(searchLower)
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
  const handleEdit = (item: PriceItem) => {
    setFormData({
      condition_id: item.condition_id || "",
      cond_name: String(item.cond_name),
      brand_id: item.brand_id || "",
      model_id: item.model_id || "",
      design_id: item.design_id || "",
      color_id: item.color_id || "",
      size_id: item.size_id || "",
      grade_id: item.grade_id || "",
      cost_exclude_vat: item.cost_exclude_vat || "",
      sale_include_vat: item.sale_include_vat || "",
      remark: item.remark ?? "",
      is_active: item.is_active,
      product_type_id: item.product_type_id || "",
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
      isInvalidId(formData.color_id) ||
      formData.cost_exclude_vat === "" ||
      formData.sale_include_vat === ""
    ) {
      const errorMsg = "กรุณากรอกข้อมูลให้ครบถ้วน (ยี่ห้อ, รุ่น, สี, ราคาทุน, ราคาขาย)";
      setSubmitError(errorMsg);
      Alert.warning("ข้อมูลไม่ครบถ้วน", errorMsg);
      return;
    }

    try {
      const payload = mapFormDataToApiPayload(formData);
      if (editingId !== null) {
        await updatePrice(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "ตั้งค่าราคามาตรฐานถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createPrice(payload);
        Alert.success("บันทึกสำเร็จ", "ตั้งค่าราคามาตรฐานถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
      setCurrentPage(1);
    } catch (err) {
      console.error("Error saving price:", err);
      setSubmitError("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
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
      header: "Color ID",
      key: "color_id",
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
      width: "100px",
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
            <InlineCreateSelect
              label="ประเภทสินค้า"
              placeholder="เลือกประเภทสินค้า..."
              options={productTypeOptions}
              value={formData.product_type_id}
              onChange={(val) => updateField("product_type_id", val as number)}
              onTriggerCreate={(name) =>
                setProductTypeModal({ isOpen: true, initialName: name })
              }
            />

            <InlineCreateSelect
              label="สภาพรถ"
              placeholder="เลือกสภาพรถ..."
              options={conditionOptions}
              value={formData.condition_id}
              onChange={(val) => updateField("condition_id", val as number)}
              onTriggerCreate={(name) =>
                setConditionModal({ isOpen: true, initialName: name })
              }
              required
            />

            <InlineCreateSelect
              label="ยี่ห้อ"
              placeholder="ค้นหาหรือเพิ่มยี่ห้อ..."
              options={brandOptions}
              value={formData.brand_id}
              onChange={(val) => updateField("brand_id", val as number)}
              onTriggerCreate={(name) =>
                setBrandModal({ isOpen: true, initialName: name })
              }
              required
            />

            <InlineCreateSelect
              label="รุ่น"
              placeholder="ค้นหาหรือเพิ่มรุ่น..."
              options={modelOptions}
              value={formData.model_id}
              onChange={(val) => updateField("model_id", val as number)}
              onTriggerCreate={(name) => {
                if (!formData.brand_id) {
                  Alert.warning(
                    "ข้อมูลไม่ครบถ้วน",
                    "กรุณาเลือกยี่ห้อสินค้าก่อนเพิ่มรุ่น",
                  );
                  return;
                }
                setModelModal({ isOpen: true, initialName: name });
              }}
              required
            />

            <InlineCreateSelect
              label="สี"
              placeholder="ค้นหาหรือเพิ่มสี..."
              options={colorOptions}
              value={formData.color_id}
              onChange={(val) => updateField("color_id", val as number)}
              onTriggerCreate={(name) =>
                setColorModal({ isOpen: true, initialName: name })
              }
              required
            />

            <InlineCreateSelect
              label="เกรด"
              placeholder="ค้นหาหรือเพิ่มเกรด..."
              options={gradeOptions}
              value={formData.grade_id}
              onChange={(val) => updateField("grade_id", val as number)}
              onTriggerCreate={(name) =>
                setGradeModal({ isOpen: true, initialName: name })
              }
            />

            <InlineCreateSelect
              label="สไตล์"
              placeholder="ค้นหาหรือเพิ่มสไตล์..."
              options={designOptions}
              value={formData.design_id}
              onChange={(val) => updateField("design_id", val as number)}
              onTriggerCreate={(name) =>
                setDesignStyleModal({ isOpen: true, initialName: name })
              }
            />

            <InlineCreateSelect
              label="ขนาด (ซีซี)"
              placeholder="ค้นหาหรือเพิ่มขนาด..."
              options={sizeOptions}
              value={formData.size_id}
              onChange={(val) => updateField("size_id", val as number)}
              onTriggerCreate={(name) =>
                setSizeModal({ isOpen: true, initialName: name })
              }
            />

            <FormInput
              label="ราคาทุน (ไม่รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.cost_exclude_vat}
              onChange={(v) => updateField("cost_exclude_vat", Number(v))}
              required
            />
            <FormInput
              label="ราคาขาย (รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.sale_include_vat}
              onChange={(v) => updateField("sale_include_vat", Number(v))}
              required
            />
            <div className="lg:col-span-2">
              <FormInput
                label="หมายเหตุ"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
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
           formData={formData}/>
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
                placeholder="ค้นหา Price Config ID, เงื่อนไข, หมายเหตุ..."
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

      <ProductTypeModal
        isOpen={productTypeModal.isOpen}
        onClose={() => setProductTypeModal((p) => ({ ...p, isOpen: false }))}
        initialName={productTypeModal.initialName}
        onSuccess={(id) => updateField("product_type_id", id)}
      />

      <BrandModal
        isOpen={brandModal.isOpen}
        onClose={() => setBrandModal((p) => ({ ...p, isOpen: false }))}
        initialName={brandModal.initialName}
        onSuccess={(id) => updateField("brand_id", id)}
      />

      <ModelModal
        isOpen={modelModal.isOpen}
        onClose={() => setModelModal((p) => ({ ...p, isOpen: false }))}
        initialName={modelModal.initialName}
        brandId={Number(formData.brand_id)}
        onSuccess={(id) => updateField("model_id", id)}
      />

      <ColorModal
        isOpen={colorModal.isOpen}
        onClose={() => setColorModal((p) => ({ ...p, isOpen: false }))}
        initialName={colorModal.initialName}
        onSuccess={(id) => updateField("color_id", id)}
      />

      <GradeModal
        isOpen={gradeModal.isOpen}
        onClose={() => setGradeModal((p) => ({ ...p, isOpen: false }))}
        initialName={gradeModal.initialName}
        onSuccess={(id) => updateField("grade_id", id)}
      />

      <ConditionModal
        isOpen={conditionModal.isOpen}
        onClose={() => setConditionModal((p) => ({ ...p, isOpen: false }))}
        initialName={conditionModal.initialName}
        onSuccess={(id) => updateField("condition_id", id)}
      />

      <SizeModal
        isOpen={sizeModal.isOpen}
        onClose={() => setSizeModal((p) => ({ ...p, isOpen: false }))}
        initialName={sizeModal.initialName}
        onSuccess={(id) => updateField("size_id", id)}
      />

      <DesignStyleModal
        isOpen={designStyleModal.isOpen}
        onClose={() => setDesignStyleModal((p) => ({ ...p, isOpen: false }))}
        initialName={designStyleModal.initialName}
        onSuccess={(id) => updateField("design_id", id)}
      />
    </div>
  );
};

export default PriceSetup;
