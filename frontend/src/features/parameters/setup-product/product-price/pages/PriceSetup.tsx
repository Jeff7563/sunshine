import { useState, useMemo, useRef } from "react";
import { FaMoneyBillWave } from "react-icons/fa6";
import { TbUpload, TbAlertTriangle, TbDownload } from "react-icons/tb";
import * as XLSX from "xlsx";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { InlineCreateSelect } from "@/components/forms";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { usePdProductPrice } from "@/regionAPI/pd/pd_product_price";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color";
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import type { ColumnDefinition } from "@/components";
import type {
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
} from "@/regionAPI/pd/pd_product_price";
import { Alert } from "@/utils/sweetalert";
import {
  ProductTypeModal,
  BrandModal,
  ModelModal,
  ColorModal,
  SizeModal,
  DesignStyleModal,
  ExcelTemplatePreviewModal,
  ImportPreviewModal,
} from "../components";
import type { ImportPreviewRow, PriceFormData, PriceItem } from "../types";
import { downloadExcelTemplate } from "../utils/excelTemplates";

const INITIAL_PRICE_FORM: PriceFormData = {
  brand_id: "",
  model_id: "",
  design_id: "",
  color_id: [],
  size_id: "",
  cost_exclude_vat: "",
  sale_include_vat: "",
  remark: "",
  is_active: true,
  product_type_id: "",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("th-TH").format(price);
const VAT_RATE = 0.07;
const formatPriceWithDecimal = (price: number | null | undefined) =>
  Number.isFinite(price)
    ? Number(price).toLocaleString("th-TH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "";

// Convert API record to UI item
const mapApiRecordToPriceItem = (record: PdProductPriceRecord): PriceItem => {
  return {
    id: record.price_id,
    price_config_id: record.price_id,
    brand_id: record.brand_id || 0,
    model_id: record.model_id || 0,
    design_id: record.design_style_id || 0,
    color_id: record.color_id || 0,
    size_id: record.size_id || 0,
    cost_exclude_vat: record.cost_price_ex_vat,
    sale_include_vat: record.retail_price_inc_vat,
    remark: record.remark,
    is_active: record.is_active ?? true,
    product_type_id: record.product_type_id || 0,
  };
};

// Convert form data to API payload
const mapFormDataToApiPayload = (
  form: Omit<PriceFormData, "color_id"> & { color_id: number | null },
): PdProductPriceUpsertPayload => ({
  product_type_id: form.product_type_id !== "" ? form.product_type_id : 1,
  condition_id: null,
  brand_id: form.brand_id !== "" ? form.brand_id : null,
  model_id: form.model_id !== "" ? form.model_id : null,
  design_style_id: form.design_id !== "" ? form.design_id : null,
  color_id: form.color_id,
  size_id: form.size_id !== "" ? form.size_id : null,
  grade_id: null,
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
  const { data: submodelData = [] } = usePdProductSubmodel();
  const { data: colorData = [] } = usePdProductColor();
  const { data: sizeData = [] } = usePdProductSize();
  const { data: designData = [] } = usePdProductDesignStyle();
  const { data: productTypeData = [] } = usePdProductType();

  const brandOptions = useMemo(
    () =>
      brandData
        .filter((b) => b.is_active !== false)
        .map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );
  const submodelOptions = useMemo(
    () =>
      submodelData
        .filter((m) => m.is_active !== false)
        .map((m) => ({
          value: m.id,
          label: m.model_name ? `${m.name} (${m.model_name})` : m.name,
        })),
    [submodelData],
  );
  const colorOptions = useMemo(
    () =>
      colorData
        .filter((c) => c.is_active !== false)
        .map((c) => ({ value: c.id, label: c.name })),
    [colorData],
  );
  const sizeOptions = useMemo(
    () =>
      sizeData
        .filter((s) => s.is_active !== false)
        .map((s) => ({ value: s.id, label: s.name })),
    [sizeData],
  );
  const designOptions = useMemo(
    () =>
      designData
        .filter((d) => d.is_active !== false)
        .map((d) => ({ value: d.id, label: d.name })),
    [designData],
  );
  const productTypeOptions = useMemo(
    () =>
      productTypeData
        .filter((t) => t.is_active !== false)
        .map((t) => ({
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
  const [importPreview, setImportPreview] = useState<ImportPreviewRow[]>([]);
  const [importFileName, setImportFileName] = useState("");
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [showImportPreview, setShowImportPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const costIncludeVat = useMemo(() => {
    const base = Number(formData.cost_exclude_vat);
    return base ? base * (1 + VAT_RATE) : 0;
  }, [formData.cost_exclude_vat]);
  const saleExcludeVat = useMemo(() => {
    if (formData.sale_include_vat === "") return null;
    const saleInc = Number(formData.sale_include_vat);
    return Number.isFinite(saleInc) ? saleInc / (1 + VAT_RATE) : null;
  }, [formData.sale_include_vat]);

  // Modals state
  const [productTypeModal, setProductTypeModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [brandModal, setBrandModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [modelModal, setModelModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [colorModal, setColorModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [sizeModal, setSizeModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [designStyleModal, setDesignStyleModal] = useState({
    isOpen: false,
    initialName: "",
  });

  // Map API records to UI items (memoized)
  const priceItems = useMemo(() => {
    return apiData.map((record) => mapApiRecordToPriceItem(record));
  }, [apiData]);

  // Filter items based on search term (memoized)
  const filteredItems = useMemo(() => {
    return priceItems.filter((item) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        String(item.price_config_id).includes(searchLower) ||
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
      brand_id: item.brand_id || "",
      model_id: item.model_id || "",
      design_id: item.design_id || "",
      color_id: item.color_id ? [item.color_id] : [],
      size_id: item.size_id || "",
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
      isInvalidId(formData.brand_id) ||
      isInvalidId(formData.model_id) ||
      formData.color_id.length === 0 ||
      formData.cost_exclude_vat === "" ||
      formData.sale_include_vat === ""
    ) {
      const errorMsg =
        "กรุณากรอกข้อมูลให้ครบถ้วน (ยี่ห้อ, รุ่น, สี, ราคาทุน, ราคาขาย)";
      setSubmitError(errorMsg);
      Alert.warning("ข้อมูลไม่ครบถ้วน", errorMsg);
      return;
    }

    try {
      if (editingId !== null) {
        const payload = mapFormDataToApiPayload({
          ...formData,
          color_id: formData.color_id[0] || null,
        });
        await updatePrice(editingId, payload);
        Alert.success(
          "อัพเดตสำเร็จ",
          "ตั้งค่าราคามาตรฐานถูกอัพเดตเรียบร้อยแล้ว",
        );
      } else {
        const promises = formData.color_id.map((cid) => {
          const payload = mapFormDataToApiPayload({
            ...formData,
            color_id: cid,
          });
          return createPrice(payload);
        });
        await Promise.all(promises);
        Alert.success(
          "บันทึกสำเร็จ",
          "ตั้งค่าราคามาตรฐานถูกบันทึกเรียบร้อยแล้ว",
        );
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

  const parseNumber = (value: any) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
  };

  const normalizeColorIds = (value: any): number[] => {
    if (Array.isArray(value)) {
      return value
        .map((v) => parseNumber(v))
        .filter((n) => Number.isFinite(n) && n > 0);
    }
    if (typeof value === "string") {
      return value
        .split(",")
        .map((v) => parseNumber(v.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
    }
    const single = parseNumber(value);
    return Number.isFinite(single) && single > 0 ? [single] : [];
  };

  const parseBoolean = (value: any) => {
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (["true", "1", "yes", "y", "ใช่"].includes(normalized)) return true;
      if (["false", "0", "no", "n", "ไม่"].includes(normalized)) return false;
    }
    if (value === undefined || value === null || value === "") return true;
    return Boolean(value);
  };

  const buildImportPreview = (rows: any[]): ImportPreviewRow[] => {
    return rows.map((row, idx) => {
      const brandId = parseNumber(row.brand_id);
      const modelId = parseNumber(row.model_id);
      const designId = parseNumber(row.design_id);
      const colorIds = normalizeColorIds(row.color_id);
      const sizeId = parseNumber(row.size_id);
      const costExcludeVat = parseNumber(row.cost_exclude_vat);
      const saleIncludeVat = parseNumber(row.sale_include_vat);
      const productTypeId = parseNumber(row.product_type_id);
      const remark = (row.remark ?? "").toString();
      const isActive = parseBoolean(row.is_active);

      const errors: string[] = [];
      if (!Number.isFinite(brandId) || brandId <= 0)
        errors.push("brand_id ว่างหรือไม่ถูกต้อง");
      if (!Number.isFinite(modelId) || modelId <= 0)
        errors.push("model_id ว่างหรือไม่ถูกต้อง");
      if (colorIds.length === 0) errors.push("color_id ว่างหรือไม่ถูกต้อง");
      if (!Number.isFinite(costExcludeVat) || costExcludeVat <= 0)
        errors.push("cost_exclude_vat ว่างหรือไม่ถูกต้อง");
      if (!Number.isFinite(saleIncludeVat) || saleIncludeVat <= 0)
        errors.push("sale_include_vat ว่างหรือไม่ถูกต้อง");

      return {
        id: idx + 1,
        excelRow: idx + 2, // include header row
        errors,
        data: {
          brand_id: Number.isFinite(brandId) ? brandId : "",
          model_id: Number.isFinite(modelId) ? modelId : "",
          design_id: Number.isFinite(designId) ? designId : "",
          color_id: colorIds,
          size_id: Number.isFinite(sizeId) ? sizeId : "",
          cost_exclude_vat: Number.isFinite(costExcludeVat)
            ? costExcludeVat
            : "",
          sale_include_vat: Number.isFinite(saleIncludeVat)
            ? saleIncludeVat
            : "",
          remark,
          is_active: isActive,
          product_type_id: Number.isFinite(productTypeId) ? productTypeId : "",
        },
      };
    });
  };

  const handleImportExcel = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        Alert.warning("ไม่พบข้อมูล", "ไฟล์ไม่มีชีตสำหรับอ่านข้อมูล");
        return;
      }
      const worksheet = workbook.Sheets[firstSheet];
      if (!worksheet) {
        Alert.warning("ไม่พบข้อมูล", "ไฟล์ไม่มีข้อมูลในชีตแรก");
        return;
      }
      const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
      const preview = buildImportPreview(jsonRows);
      setImportPreview(preview);
      setImportFileName(file.name);
      setShowImportPreview(true);
    } catch (err) {
      console.error("Import excel failed", err);
      Alert.error("นำเข้าไฟล์ไม่สำเร็จ", "ไม่สามารถอ่านไฟล์ Excel ได้");
    } finally {
      if (event.target) event.target.value = "";
    }
  };

  const removeImportRow = (id: number) => {
    setImportPreview((prev) => prev.filter((row) => row.id !== id));
  };

  const resetImportPreview = () => {
    setImportPreview([]);
    setImportFileName("");
    setShowImportPreview(false);
  };

  const hasImportErrors = importPreview.some((row) => row.errors.length > 0);

  const handleImportSubmit = async () => {
    if (!importPreview.length || hasImportErrors) return;
    try {
      const payloads: PdProductPriceUpsertPayload[] = [];
      importPreview.forEach((row) => {
        row.data.color_id.forEach((cid) => {
          payloads.push(
            mapFormDataToApiPayload({
              ...row.data,
              color_id: cid,
            }),
          );
        });
      });
      await Promise.all(payloads.map((payload) => createPrice(payload)));
      Alert.success("บันทึกสำเร็จ", "บันทึกข้อมูลจากไฟล์ Excel แล้ว");
      resetImportPreview();
      setCurrentPage(1);
    } catch (err) {
      console.error("Save import failed", err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลที่นำเข้าได้");
    }
  };

  const columns: ColumnDefinition<PriceItem>[] = [
    {
      header: "รหัส",
      key: "price_config_id",
      width: "12%",
    },
    {
      header: "รหัสยี่ห้อ",
      key: "brand_id",
    },
    {
      header: "รหัสรุ่น",
      key: "model_id",
    },
    {
      header: "รหัสสี",
      key: "color_id",
    },
    {
      header: "ราคาทุนไม่รวม Vat",
      key: "cost_exclude_vat",
      render: (item) => formatPrice(item.cost_exclude_vat),
    },
    {
      header: "ราคาขายรวม Vat",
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SetupPageHeader
          title="ตั้งค่าราคามาตรฐาน"
          subtitle="จัดการข้อมูลการตั้งค่าราคามาตรฐานสินค้า"
          icon={FaMoneyBillWave}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplatePreview(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            <TbDownload className="h-4 w-4" />
            Excel Template (Preview)
          </button>
          {importPreview.length > 0 && (
            <button
              type="button"
              onClick={() => setShowImportPreview(true)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                hasImportErrors
                  ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <TbAlertTriangle className="h-4 w-4" />
              ดูตัวอย่างนำเข้า
            </button>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-100 transition"
          >
            <TbUpload className="h-4 w-4" />
            นำเข้า Excel
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleImportExcel}
          />
        </div>
      </div>

      <ExcelTemplatePreviewModal
        isOpen={showTemplatePreview}
        onClose={() => setShowTemplatePreview(false)}
        onDownload={(mode) => downloadExcelTemplate(mode)}
      />

      <ImportPreviewModal
        isOpen={showImportPreview}
        onClose={() => setShowImportPreview(false)}
        fileName={importFileName}
        previewRows={importPreview}
        hasErrors={hasImportErrors}
        onClear={resetImportPreview}
        onRemoveRow={removeImportRow}
        onSubmit={handleImportSubmit}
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
              label="รุ่นย่อย"
              placeholder="ค้นหาหรือเพิ่มรุ่นย่อย..."
              options={submodelOptions}
              value={formData.model_id}
              onChange={(val) => updateField("model_id", val as number)}
              onTriggerCreate={(name) => {
                if (!formData.brand_id) {
                  Alert.warning(
                    "ข้อมูลไม่ครบถ้วน",
                    "กรุณาเลือกยี่ห้อสินค้าก่อนเพิ่มรุ่นย่อย",
                  );
                  return;
                }
                setModelModal({ isOpen: true, initialName: name });
              }}
              required
            />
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
              label="สี"
              placeholder="ค้นหาหรือเพิ่มสี..."
              options={colorOptions}
              value={formData.color_id}
              onChange={(val) => updateField("color_id", val as number[])}
              onTriggerCreate={(name) =>
                setColorModal({ isOpen: true, initialName: name })
              }
              isMulti
              required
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
              label="ราคาทุน (รวม VAT)"
              type="number"
              placeholder="คำนวณอัตโนมัติ"
              value={formatPriceWithDecimal(costIncludeVat)}
              onChange={() => {}}
              readOnly
            />
            <FormInput
              label="ราคาขาย (รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.sale_include_vat}
              onChange={(v) => updateField("sale_include_vat", Number(v))}
              required
            />
            <FormInput
              label="ราคาขาย (ไม่รวม VAT)"
              type="text"
              placeholder="คำนวณอัตโนมัติ"
              value={formatPriceWithDecimal(saleExcludeVat)}
              onChange={() => {}}
              readOnly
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
          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
            formData={formData}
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
                placeholder="ค้นหา Price Config ID, หมายเหตุ..."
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
        onSuccess={(id) => updateField("color_id", [...formData.color_id, id])}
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
