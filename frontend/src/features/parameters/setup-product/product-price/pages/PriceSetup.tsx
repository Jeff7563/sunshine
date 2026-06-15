import { useState, useMemo } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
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
  const { data: brandData = [], createBrand } = usePdProductBrand();
  const { data: modelData = [], createModel } = usePdProductModel();
  const { data: colorData = [], createColor } = usePdProductColor();
  const { data: sizeData = [], createSize } = usePdProductSize();
  const { data: conditionData = [], createCondition } = usePdProductCondition();
  const { data: designData = [] } = usePdProductDesignStyle();
  const { data: gradeData = [], createGrade } = usePdProductGrade();
  const { data: productTypeData = [], createProductType } = usePdProductType();

  // Transform lookup data for Select components
  const brandOptions = useMemo(
    () => brandData.map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );
  const modelOptions = useMemo(
    () => modelData.map((m) => ({ value: m.id, label: m.name })),
    [modelData],
  );
  const colorOptions = useMemo(
    () => colorData.map((c) => ({ value: c.id, label: c.name })),
    [colorData],
  );
  const sizeOptions = useMemo(
    () => sizeData.map((s) => ({ value: s.id, label: s.name })),
    [sizeData],
  );
  const conditionOptions = useMemo(
    () => conditionData.map((c) => ({ value: c.id, label: c.name })),
    [conditionData],
  );
  const designOptions = useMemo(
    () => designData.map((d) => ({ value: d.id, label: d.name })),
    [designData],
  );
  const gradeOptions = useMemo(
    () => gradeData.map((g) => ({ value: g.id, label: g.name })),
    [gradeData],
  );
  const productTypeOptions = useMemo(
    () =>
      productTypeData.map((t) => ({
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

  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [isProductTypeModalOpen, setIsProductTypeModalOpen] = useState(false);
  const [productTypeForm, setProductTypeForm] = useState({
    name: "",
    remark: "",
    is_active: true,
  });

  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState({
    name: "",
    remark: "",
    is_active: true,
  });

  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [modelForm, setModelForm] = useState({
    name: "",
    brand_id: 0,
    remark: "",
    is_active: true,
  });

  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [colorForm, setColorForm] = useState({
    name: "",
    remark: "",
    is_active: true,
  });

  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [gradeForm, setGradeForm] = useState({ name: "", remark: "", is_active: true, grade_direction: "inbound" });

  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [conditionForm, setConditionForm] = useState({ name: "", remark: "", is_active: true });

  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [sizeForm, setSizeForm] = useState({ name: "", remark: "", is_active: true });

  const handleConditionSubmit = async () => {
    if (!conditionForm.name) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createCondition({ name: conditionForm.name, remark: conditionForm.remark, is_active: conditionForm.is_active });
      Alert.success("สำเร็จ", `เพิ่มสภาพรถ "${conditionForm.name}" เรียบร้อยแล้ว`);
      updateField("condition_id", res.id);
      setIsConditionModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const handleSizeSubmit = async () => {
    if (!sizeForm.name) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createSize({ name: sizeForm.name, remark: sizeForm.remark, is_active: sizeForm.is_active });
      Alert.success("สำเร็จ", `เพิ่มขนาด "${sizeForm.name}" เรียบร้อยแล้ว`);
      updateField("size_id", res.id);
      setIsSizeModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const handleProductTypeSubmit = async () => {
    if (!productTypeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createProductType({
        category_name: productTypeForm.name,
        remark: productTypeForm.remark,
        is_active: productTypeForm.is_active,
      } as any);
      Alert.success(
        "สำเร็จ",
        `เพิ่มประเภทสินค้า "${productTypeForm.name}" เรียบร้อยแล้ว`,
      );
      updateField("product_type_id", res.category_id);
      setIsProductTypeModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleBrandSubmit = async () => {
    if (!brandForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createBrand(brandForm as any);
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      updateField("brand_id", res.id);
      setIsBrandModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleModelSubmit = async () => {
    if (!modelForm.name || !modelForm.brand_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อและเลือกยี่ห้อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createModel({
        model_name: modelForm.name,
        brand_id: modelForm.brand_id,
        remark: modelForm.remark,
        is_active: modelForm.is_active,
      } as any);
      Alert.success("สำเร็จ", `เพิ่มรุ่น "${modelForm.name}" เรียบร้อยแล้ว`);
      updateField("model_id", res.id);
      setIsModelModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleColorSubmit = async () => {
    if (!colorForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createColor(colorForm as any);
      Alert.success("สำเร็จ", `เพิ่มสี "${colorForm.name}" เรียบร้อยแล้ว`);
      updateField("color_id", res.id);
      setIsColorModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleGradeSubmit = async () => {
    if (!gradeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createGrade(gradeForm as any);
      Alert.success("สำเร็จ", `เพิ่มเกรด "${gradeForm.name}" เรียบร้อยแล้ว`);
      updateField("grade_id", res.id);
      setIsGradeModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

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
      setSubmitError(
        "กรุณากรอกข้อมูลให้ครบถ้วน (ยี่ห้อ, รุ่น, สี, ราคาทุน, ราคาขาย)",
      );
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
              onTriggerCreate={(name) => {
                setProductTypeForm({ name, remark: "", is_active: true });
                setIsProductTypeModalOpen(true);
              }}
            />

            <InlineCreateSelect
              label="สภาพรถ"
              placeholder="เลือกสภาพรถ..."
              options={conditionOptions}
              value={formData.condition_id}
              onChange={(val) => updateField("condition_id", val as number)}
              onTriggerCreate={(name) => {
                setConditionForm({ name, remark: "", is_active: true });
                setIsConditionModalOpen(true);
              }}
              required
            />

            <InlineCreateSelect
              label="ยี่ห้อ"
              placeholder="ค้นหาหรือเพิ่มยี่ห้อ..."
              options={brandOptions}
              value={formData.brand_id}
              onChange={(val) => updateField("brand_id", val as number)}
              onTriggerCreate={(name) => {
                setBrandForm({ name, remark: "", is_active: true });
                setIsBrandModalOpen(true);
              }}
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
                setModelForm({
                  name,
                  brand_id: Number(formData.brand_id),
                  remark: "",
                  is_active: true,
                });
                setIsModelModalOpen(true);
              }}
              required
            />

            <InlineCreateSelect
              label="สี"
              placeholder="ค้นหาหรือเพิ่มสี..."
              options={colorOptions}
              value={formData.color_id}
              onChange={(val) => updateField("color_id", val as number)}
              onTriggerCreate={(name) => {
                setColorForm({ name, remark: "", is_active: true });
                setIsColorModalOpen(true);
              }}
              required
            />

            <InlineCreateSelect
              label="เกรด"
              placeholder="ค้นหาหรือเพิ่มเกรด..."
              options={gradeOptions}
              value={formData.grade_id}
              onChange={(val) => updateField("grade_id", val as number)}
              onTriggerCreate={(name) => {
                setGradeForm({
                  name,
                  remark: "",
                  grade_direction: "inbound",
                  is_active: true,
                });
                setIsGradeModalOpen(true);
              }}
            />

            <InlineCreateSelect
              label="สไตล์"
              placeholder="ค้นหาหรือเพิ่มสไตล์..."
              options={designOptions}
              value={formData.design_id}
              onChange={(val) => updateField("design_id", val as number)}
              onTriggerCreate={(name) => {
                setProductTypeForm({ name, remark: "", is_active: true });
                setIsProductTypeModalOpen(true);
              }}
            />

            <InlineCreateSelect
              label="ขนาด (ซีซี)"
              placeholder="ค้นหาหรือเพิ่มขนาด..."
              options={sizeOptions}
              value={formData.size_id}
              onChange={(val) => updateField("size_id", val as number)}
              onTriggerCreate={(name) => {
                setSizeForm({ name, remark: "", is_active: true });
                setIsSizeModalOpen(true);
              }}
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

      {isProductTypeModalOpen && (
        <ModalFrame
          title="เพิ่มประเภทสินค้าใหม่"
          maxWidth="md"
          onClose={() => setIsProductTypeModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อประเภทสินค้า"
              placeholder="กรอกชื่อ"
              value={productTypeForm.name}
              onChange={(v) =>
                setProductTypeForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={productTypeForm.remark}
              onChange={(v) =>
                setProductTypeForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={productTypeForm.is_active}
              onChange={(v) =>
                setProductTypeForm((p) => ({ ...p, is_active: v }))
              }
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsProductTypeModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleProductTypeSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isBrandModalOpen && (
        <ModalFrame
          title="เพิ่มยี่ห้อใหม่"
          maxWidth="md"
          onClose={() => setIsBrandModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="กรอกชื่อ"
              value={brandForm.name}
              onChange={(v) =>
                setBrandForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={brandForm.remark}
              onChange={(v) =>
                setBrandForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={brandForm.is_active}
              onChange={(v) => setBrandForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsBrandModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleBrandSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isModelModalOpen && (
        <ModalFrame
          title="เพิ่มรุ่นใหม่"
          maxWidth="md"
          onClose={() => setIsModelModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อรุ่น"
              placeholder="กรอกชื่อ"
              value={modelForm.name}
              onChange={(v) =>
                setModelForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={modelForm.remark}
              onChange={(v) =>
                setModelForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={modelForm.is_active}
              onChange={(v) => setModelForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsModelModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleModelSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isColorModalOpen && (
        <ModalFrame
          title="เพิ่มสีใหม่"
          maxWidth="md"
          onClose={() => setIsColorModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อสี"
              placeholder="กรอกชื่อ"
              value={colorForm.name}
              onChange={(v) =>
                setColorForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={colorForm.remark}
              onChange={(v) =>
                setColorForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={colorForm.is_active}
              onChange={(v) => setColorForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsColorModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleColorSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isGradeModalOpen && (
        <ModalFrame
          title="เพิ่มเกรดใหม่"
          maxWidth="md"
          onClose={() => setIsGradeModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อเกรด"
              placeholder="กรอกชื่อ"
              value={gradeForm.name}
              onChange={(v) =>
                setGradeForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={gradeForm.remark}
              onChange={(v) =>
                setGradeForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={gradeForm.is_active}
              onChange={(v) => setGradeForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsGradeModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleGradeSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
      {isConditionModalOpen && (
        <ModalFrame title="เพิ่มสภาพรถใหม่" maxWidth="md" onClose={() => setIsConditionModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อสภาพรถ" placeholder="กรอกชื่อ" value={conditionForm.name} onChange={(v) => setConditionForm(p => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={conditionForm.remark} onChange={(v) => setConditionForm(p => ({ ...p, remark: v as string }))} />
            <IsActive value={conditionForm.is_active} onChange={(v) => setConditionForm(p => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsConditionModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleConditionSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isSizeModalOpen && (
        <ModalFrame title="เพิ่มขนาดใหม่" maxWidth="md" onClose={() => setIsSizeModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อขนาด (ซีซี)" placeholder="กรอกชื่อ" value={sizeForm.name} onChange={(v) => setSizeForm(p => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={sizeForm.remark} onChange={(v) => setSizeForm(p => ({ ...p, remark: v as string }))} />
            <IsActive value={sizeForm.is_active} onChange={(v) => setSizeForm(p => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsSizeModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleSizeSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default PriceSetup;
