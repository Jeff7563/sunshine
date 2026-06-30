import { useState, useMemo, useRef } from "react";
import { FaMoneyBillWave } from "react-icons/fa6";
import { TbUpload, TbDownload } from "react-icons/tb";
import * as XLSX from "xlsx";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import StatusBadge from "@/components/data-display/StatusBadge";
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
import { usePdProductCondition } from "@/regionAPI/pd/pd_product_condition/hook";
import type { ColumnDefinition } from "@/components";
import type {
  PdProductPriceRecord,
  PdProductPriceUpsertPayload,
  PdProductPriceImportPreviewRow,
  PdProductPriceImportPreviewSheet,
  PdProductPriceTableRow,
  PdProductPriceApprovalStatus,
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
  ImportExcelDropOverlay,
} from "../components";
import { downloadExcelTemplate } from "../utils/excelTemplates";

const INITIAL_PRICE_FORM: PdProductPriceRecord = {
  price_id: 0,
  brand_id: null,
  model_id: null,
  design_style_id: null,
  color_id: [],
  size_id: null,
  cost_price_ex_vat: null,
  retail_price_inc_vat: null,
  remark: "",
  is_active: true,
  product_type_id: null,
  condition_id: null,
  grade_id: null,
  approval_status: "draft",
};

const parsePriceField = (value: string | number | ""): number | null => {
  if (value === "" || value == null) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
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

const mapRecordToUpsertPayload = (
  record: PdProductPriceRecord,
  approvalStatus: PdProductPriceApprovalStatus,
): PdProductPriceUpsertPayload => ({
  product_type_id: record.product_type_id ?? 1,
  condition_id: record.condition_id,
  brand_id: record.brand_id,
  model_id: record.model_id,
  design_style_id: record.design_style_id,
  color_id: record.color_id,
  size_id: record.size_id,
  grade_id: record.grade_id,
  cost_price_ex_vat: record.cost_price_ex_vat ?? 0,
  retail_price_inc_vat: record.retail_price_inc_vat ?? 0,
  remark: record.remark,
  is_active: record.is_active ?? true,
  approval_status: approvalStatus,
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
  } = usePdProductPrice();

  // Lookup data hooks
  const { data: brandData = [] } = usePdProductBrand();
  const { data: submodelData = [] } = usePdProductSubmodel();
  const { data: colorData = [] } = usePdProductColor();
  const { data: sizeData = [] } = usePdProductSize();
  const { data: designData = [] } = usePdProductDesignStyle();
  const { data: productTypeData = [] } = usePdProductType();
  const { data: conditionData = [] } = usePdProductCondition();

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
  const [formData, setFormData] =
    useState<PdProductPriceRecord>(INITIAL_PRICE_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [importSheets, setImportSheets] = useState<
    PdProductPriceImportPreviewSheet[]
  >([]);
  const [importFileName, setImportFileName] = useState("");
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [showImportPreview, setShowImportPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const costIncludeVat = useMemo(() => {
    if (formData.cost_price_ex_vat == null || formData.cost_price_ex_vat <= 0)
      return null;
    return formData.cost_price_ex_vat * (1 + VAT_RATE);
  }, [formData.cost_price_ex_vat]);
  const saleExcludeVat = useMemo(() => {
    if (
      formData.retail_price_inc_vat == null ||
      formData.retail_price_inc_vat <= 0
    )
      return null;
    return formData.retail_price_inc_vat / (1 + VAT_RATE);
  }, [formData.retail_price_inc_vat]);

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

  const filteredItems = useMemo(() => {
    return apiData.filter((item) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        String(item.price_id).includes(searchLower) ||
        String(item.remark || "")
          .toLowerCase()
          .includes(searchLower)
      );
    });
  }, [apiData, searchTerm]);

  const tableItems = useMemo<PdProductPriceTableRow[]>(
    () => filteredItems.map((item) => ({ ...item, id: item.price_id })),
    [filteredItems],
  );

  // Pagination
  const pageSize = 10;
  const totalItems = filteredItems.length;
  const startIndex = (currentPage - 1) * pageSize;
  const pagedItems = tableItems.slice(startIndex, startIndex + pageSize);

  // Reset form
  const resetForm = () => {
    setFormData(INITIAL_PRICE_FORM);
    setEditingId(null);
    setSubmitError(null);
  };

  // Handle edit
  const handleEdit = (item: PdProductPriceRecord) => {
    if (item.approval_status === "pending") {
      Alert.info(
        "ไม่สามารถแก้ไขได้",
        "รายการนี้อยู่ระหว่างรออนุมัติจาก CEO กรุณารอผลอนุมัติก่อน",
      );
      return;
    }
    if (item.approval_status === "approved") {
      Alert.info("ไม่สามารถแก้ไขได้", "รายการนี้ได้รับการอนุมัติแล้ว");
      return;
    }
    setFormData({
      ...item,
      approval_status: item.approval_status ?? "draft",
    });
    setEditingId(item.price_id);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const validateForApproval = () => {
    const isInvalidId = (val: number | null) => val == null || val === 0;
    if (
      isInvalidId(formData.brand_id) ||
      isInvalidId(formData.model_id) ||
      formData.color_id.length === 0 ||
      formData.cost_price_ex_vat == null ||
      formData.cost_price_ex_vat <= 0 ||
      formData.retail_price_inc_vat == null ||
      formData.retail_price_inc_vat <= 0
    ) {
      return "กรุณากรอกข้อมูลให้ครบถ้วน (ยี่ห้อ, รุ่น, สี, ราคาทุน, ราคาขาย)";
    }
    return null;
  };

  const handleSave = async (mode: PdProductPriceApprovalStatus) => {
    const isDraft = mode === "draft";

    if (!isDraft) {
      const errorMsg = validateForApproval();
      if (errorMsg) {
        setSubmitError(errorMsg);
        Alert.warning("ข้อมูลไม่ครบถ้วน", errorMsg);
        return;
      }
    }

    setIsSaving(true);
    try {
      const payload = mapRecordToUpsertPayload(
        editingId !== null
          ? { ...formData, color_id: formData.color_id.slice(0, 1) }
          : formData,
        mode,
      );

      if (editingId !== null) {
        await updatePrice(editingId, payload);
        await Alert.success(
          isDraft ? "บันทึกฉบับร่างสำเร็จ" : "ส่งขออนุมัติสำเร็จ",
          isDraft
            ? "ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้"
            : "ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว",
        );
      } else {
        await createPrice(payload);
        await Alert.success(
          isDraft ? "บันทึกฉบับร่างสำเร็จ" : "บันทึกและส่งขออนุมัติสำเร็จ",
          isDraft
            ? "ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้"
            : "ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว",
        );
      }
      resetForm();
      setCurrentPage(1);
    } catch (err) {
      console.error("Error saving price:", err);
      setSubmitError("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDraft = () => handleSave("draft");
  const handleSubmitForApproval = () => handleSave("pending");

  const getApprovalStatusLabel = (status?: PdProductPriceApprovalStatus) => {
    if (!status) return "ใช้งานอยู่";
    switch (status) {
      case "draft":
        return "ฉบับร่าง";
      case "pending":
        return "รออนุมัติ";
      case "approved":
        return "อนุมัติแล้ว";
      default:
        return status;
    }
  };

  // Update form field
  const updateField = <K extends keyof PdProductPriceRecord>(
    field: K,
    value: PdProductPriceRecord[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError(null);
  };

  const parseNumber = (value: any) => {
    if (typeof value === "string") {
      value = value.replace(/,/g, "");
    }
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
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

  const buildImportPreviewForSheet = (
    sheetName: string,
    headers: string[],
    rows: any[],
  ): PdProductPriceImportPreviewRow[] => {
    const getRowValue = (row: any, keys: string[]): string => {
      for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null) {
          return String(row[key]).trim();
        }
      }
      return "";
    };

    let salesTypeNormalized: "ขายสด" | "ขายผ่อน" | "" = "";
    if (sheetName.includes("สด") || sheetName.toLowerCase().includes("cash")) {
      salesTypeNormalized = "ขายสด";
    } else if (
      sheetName.includes("ผ่อน") ||
      sheetName.includes("ไฟแนนซ์") ||
      sheetName.toLowerCase().includes("finance") ||
      sheetName.toLowerCase().includes("loan")
    ) {
      salesTypeNormalized = "ขายผ่อน";
    }

    const firstPass: PdProductPriceImportPreviewRow[] = rows.map(
      (row, idx): PdProductPriceImportPreviewRow => {
        const rawBrand = getRowValue(row, [
          "ยี่ห้อ",
          "brand",
          "brand_id",
          "brand_name",
        ]);
        const rawModel = getRowValue(row, [
          "ชื่อรุ่น",
          "รุ่น",
          "รุ่น/แบบ",
          "model",
          "model_id",
          "model_name",
        ]);
        const rawDesign = getRowValue(row, [
          "สไตล์",
          "แบบ",
          "สไตล์/แบบ",
          "design",
          "design_id",
          "design_style",
          "design_name",
        ]);
        const rawColor = getRowValue(row, [
          "สี",
          "color",
          "color_id",
          "color_name",
        ]);
        const rawSize = getRowValue(row, [
          "ขนาด",
          "size",
          "size_id",
          "size_name",
        ]);
        const rawProductType = getRowValue(row, [
          "ประเภทสินค้า",
          "product_type",
          "product_type_id",
          "product_type_name",
        ]);
        const rawSalesType = getRowValue(row, [
          "ประเภทการขาย",
          "ประเภทขาย",
          "ประเภท",
          "sales_type",
          "sale_type",
          "Sales Type",
        ]);

        const rawCostExcludeVat = getRowValue(row, [
          "ราคาทุนไม่รวม VAT",
          "ราคาทุนไม่รวม Vat",
          "cost_exclude_vat",
        ]);
        const rawSaleIncludeVat = getRowValue(row, [
          "สดทันที",
          "ยอดจัด",
          "ราคาขายรวม VAT",
          "ราคาขายรวม Vat",
          "sale_include_vat",
        ]);
        const rawRemark = getRowValue(row, ["หมายเหตุ", "remark"]);
        const rawIsActive = getRowValue(row, ["สถานะ", "is_active", "active"]);

        const brandRec = brandData.find(
          (b) =>
            String(b.name).trim().toLowerCase() === rawBrand.toLowerCase() ||
            String(b.id) === rawBrand,
        );
        const brandId = brandRec ? brandRec.id : Number(rawBrand) || null;

        const modelRec = submodelData.find(
          (m) =>
            String(m.name).trim().toLowerCase() === rawModel.toLowerCase() ||
            String(m.id) === rawModel,
        );
        const modelId = modelRec ? modelRec.id : Number(rawModel) || null;

        const designRec = designData.find(
          (d) =>
            String(d.name).trim().toLowerCase() === rawDesign.toLowerCase() ||
            String(d.id) === rawDesign,
        );
        const designId = designRec ? designRec.id : Number(rawDesign) || null;

        const sizeRec = sizeData.find(
          (s) =>
            String(s.name).trim().toLowerCase() === rawSize.toLowerCase() ||
            String(s.id) === rawSize,
        );
        const sizeId = sizeRec ? sizeRec.id : Number(rawSize) || null;

        const ptRec = productTypeData.find(
          (t) =>
            String(t.category_name).trim().toLowerCase() ===
              rawProductType.toLowerCase() ||
            String(t.category_id) === rawProductType,
        );
        const productTypeId = ptRec
          ? ptRec.category_id
          : Number(rawProductType) || null;

        const rawColorsList = rawColor
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const colorIds = rawColorsList
          .map((rc) => {
            const colorRec = colorData.find(
              (c) =>
                String(c.name).trim().toLowerCase() === rc.toLowerCase() ||
                String(c.id) === rc,
            );
            return colorRec ? colorRec.id : Number(rc);
          })
          .filter((n) => Number.isFinite(n) && n > 0);

        let rowSalesType = salesTypeNormalized;
        if (rawSalesType) {
          if (
            rawSalesType.includes("สด") ||
            rawSalesType.toLowerCase().includes("cash")
          ) {
            rowSalesType = "ขายสด";
          } else if (
            rawSalesType.includes("ผ่อน") ||
            rawSalesType.includes("ไฟแนนซ์") ||
            rawSalesType.toLowerCase().includes("installment") ||
            rawSalesType.toLowerCase().includes("loan") ||
            rawSalesType.toLowerCase().includes("finance")
          ) {
            rowSalesType = "ขายผ่อน";
          }
        }
        if (!rowSalesType) {
          rowSalesType = salesTypeNormalized || "ขายสด";
        }

        const condRec = conditionData.find((c) => c.name === rowSalesType);
        const conditionId = condRec ? condRec.id : null;

        const hasCostColumn = headers.some(
          (h) => h.includes("ทุน") || h.toLowerCase().includes("cost"),
        );
        const costExcludeVat = hasCostColumn
          ? parseNumber(rawCostExcludeVat)
          : 0;
        const saleIncludeVat = parseNumber(rawSaleIncludeVat);
        const remark = rawRemark;
        const isActive = parseBoolean(rawIsActive);

        const errors: string[] = [];
        if (!brandId) errors.push("ไม่พบข้อมูลยี่ห้อในระบบ");
        if (!modelId) errors.push("ไม่พบข้อมูลรุ่นในระบบ");
        if (colorIds.length === 0) errors.push("ไม่พบข้อมูลสีในระบบ");
        if (
          hasCostColumn &&
          (!Number.isFinite(costExcludeVat) || costExcludeVat <= 0)
        )
          errors.push("ราคาทุนไม่ถูกต้อง");
        if (!Number.isFinite(saleIncludeVat) || saleIncludeVat <= 0)
          errors.push("ราคาขายไม่ถูกต้อง");

        const rawMapping: Record<string, string> = {};
        headers.forEach((h) => {
          rawMapping[h] =
            row[h] !== undefined && row[h] !== null
              ? String(row[h]).trim()
              : "";
        });

        return {
          id: idx + 1,
          excelRow: idx + 2,
          sheetName,
          raw: rawMapping,
          data: {
            price_id: 0,
            brand_id: brandId,
            model_id: modelId,
            design_style_id: designId,
            color_id: colorIds,
            size_id: sizeId,
            cost_price_ex_vat: Number.isFinite(costExcludeVat)
              ? costExcludeVat
              : 0,
            retail_price_inc_vat: Number.isFinite(saleIncludeVat)
              ? saleIncludeVat
              : 0,
            remark,
            is_active: isActive,
            product_type_id: productTypeId ?? 1,
            condition_id: conditionId,
            grade_id: null,
          },
          errors,
          isDuplicateInSystem: false,
          isDuplicateInFile: false,
        };
      },
    );

    return firstPass.map((row, idx): PdProductPriceImportPreviewRow => {
      const isDuplicateInSystem = row.data.color_id.some((cid) => {
        return apiData.some(
          (item) =>
            item.brand_id === row.data.brand_id &&
            item.model_id === row.data.model_id &&
            item.design_style_id === row.data.design_style_id &&
            item.color_id.includes(cid) &&
            item.size_id === row.data.size_id &&
            item.product_type_id === row.data.product_type_id &&
            item.condition_id === row.data.condition_id,
        );
      });

      const isDuplicateInFile = firstPass.some((otherRow, otherIdx) => {
        if (idx === otherIdx) return false;
        const hasCommonColor = row.data.color_id.some((cid) =>
          otherRow.data.color_id.includes(cid),
        );
        return (
          row.data.brand_id === otherRow.data.brand_id &&
          row.data.model_id === otherRow.data.model_id &&
          row.data.design_style_id === otherRow.data.design_style_id &&
          hasCommonColor &&
          row.data.size_id === otherRow.data.size_id &&
          row.data.product_type_id === otherRow.data.product_type_id &&
          row.data.condition_id === otherRow.data.condition_id
        );
      });

      return {
        ...row,
        isDuplicateInSystem,
        isDuplicateInFile,
      };
    });
  };

  const importExcelFile = async (file: File) => {
    const lowerName = (file.name || "").toLowerCase();
    if (!lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls")) {
      Alert.warning("ไฟล์ไม่รองรับ", "กรุณาเลือกไฟล์ Excel (.xlsx หรือ .xls)");
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      if (workbook.SheetNames.length === 0) {
        Alert.warning("ไม่พบข้อมูล", "ไฟล์ไม่มีชีตสำหรับอ่านข้อมูล");
        return;
      }

      const tempSheets: PdProductPriceImportPreviewSheet[] = [];

      for (const sheetName of workbook.SheetNames) {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) continue;

        let range = 0;
        const cellA1 = worksheet["A1"];
        if (cellA1 && cellA1.v) {
          const titleText = String(cellA1.v);
          if (
            titleText.includes("ตารางราคา") ||
            titleText.includes("ตารางยอดจัด") ||
            titleText.includes("เริ่มใช้")
          ) {
            range = 1;
          }
        }

        const headerRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          range,
          header: 1,
          defval: "",
        });
        const firstHeaderRow = headerRows[0];
        if (!firstHeaderRow || firstHeaderRow.length === 0) {
          continue;
        }

        const headers = firstHeaderRow
          .map((h) => String(h || "").trim())
          .filter(Boolean);
        const jsonRows = XLSX.utils.sheet_to_json(worksheet, {
          range,
          defval: "",
        });
        if (jsonRows.length === 0) {
          continue;
        }

        const previewRows = buildImportPreviewForSheet(
          sheetName,
          headers,
          jsonRows,
        );
        if (previewRows.length > 0) {
          tempSheets.push({
            sheetName,
            headers,
            rows: previewRows,
          });
        }
      }

      if (tempSheets.length === 0) {
        Alert.warning(
          "ไม่พบข้อมูล",
          "ไม่สามารถอ่านข้อมูลที่มีรูปแบบถูกต้องจากไฟล์ได้",
        );
        return;
      }

      setImportSheets(tempSheets);
      setImportFileName(file.name);
      setShowImportPreview(true);
    } catch (err) {
      console.error("Import excel failed", err);
      Alert.error("นำเข้าไฟล์ไม่สำเร็จ", "ไม่สามารถอ่านไฟล์ Excel ได้");
    }
  };

  const handleImportExcel = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await importExcelFile(file);
    } finally {
      event.target.value = "";
    }
  };

  const removeImportRow = (sheetName: string, id: number) => {
    setImportSheets((prev) =>
      prev
        .map((sheet) => {
          if (sheet.sheetName !== sheetName) return sheet;
          return {
            ...sheet,
            rows: sheet.rows.filter((row) => row.id !== id),
          };
        })
        .filter((sheet) => sheet.rows.length > 0),
    );
  };

  const resetImportPreview = () => {
    setImportSheets([]);
    setImportFileName("");
    setShowImportPreview(false);
  };

  const hasImportErrors = importSheets.some((sheet) =>
    sheet.rows.some((row) => row.errors.length > 0),
  );

  const handleImportSubmit = async () => {
    const allRows = importSheets.flatMap((sheet) => sheet.rows);
    if (!allRows.length || hasImportErrors) return;
    try {
      const payloads: PdProductPriceUpsertPayload[] = allRows.map((row) =>
        mapRecordToUpsertPayload(row.data, "pending"),
      );
      await Promise.all(payloads.map((payload) => createPrice(payload)));
      Alert.success("บันทึกสำเร็จ", "บันทึกข้อมูลจากไฟล์ Excel แล้ว");
      resetImportPreview();
      setCurrentPage(1);
    } catch (err) {
      console.error("Save import failed", err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลที่นำเข้าได้");
    }
  };

  const columns: ColumnDefinition<PdProductPriceTableRow>[] = [
    {
      header: "รหัส",
      key: "price_id",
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
      render: (item) => item.color_id.join(", ") || "-",
    },
    {
      header: "ราคาทุนไม่รวม Vat",
      key: "cost_price_ex_vat",
      render: (item) =>
        item.cost_price_ex_vat != null
          ? formatPrice(item.cost_price_ex_vat)
          : "-",
    },
    {
      header: "ราคาขายรวม Vat",
      key: "retail_price_inc_vat",
      render: (item) =>
        item.retail_price_inc_vat != null
          ? formatPrice(item.retail_price_inc_vat)
          : "-",
    },
    {
      header: "สถานะอนุมัติ",
      key: "approval_status",
      align: "center",
      width: "120px",
      render: (item) => (
        <StatusBadge
          status={item.approval_status ?? "approved"}
          label={getApprovalStatusLabel(item.approval_status)}
        />
      ),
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
      render: (item) => <ActionButtons onEdit={() => handleEdit(item)} />,
    },
  ];

  return (
    <div className="space-y-6">
      <ImportExcelDropOverlay onFileDropped={importExcelFile} />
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
        importSheets={importSheets}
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
              value={formData.design_style_id}
              onChange={(val) => updateField("design_style_id", val as number)}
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
              value={formData.cost_price_ex_vat ?? ""}
              onChange={(v) =>
                updateField("cost_price_ex_vat", parsePriceField(v))
              }
              required
            />
            <FormInput
              label="ราคาทุน (รวม VAT)"
              type="text"
              placeholder="คำนวณอัตโนมัติ"
              value={formatPriceWithDecimal(costIncludeVat)}
              onChange={() => {}}
              readOnly
            />
            <FormInput
              label="ราคาขาย (รวม VAT)"
              type="number"
              placeholder="0.00"
              value={formData.retail_price_inc_vat ?? ""}
              onChange={(v) =>
                updateField("retail_price_inc_vat", parsePriceField(v))
              }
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
            onDraft={handleSaveDraft}
            onSubmit={handleSubmitForApproval}
            formData={formData}
            disabled={isSaving}
            submitLabel={
              editingId !== null ? "ส่งขออนุมัติ" : "บันทึกเพื่อรออนุมัติ"
            }
            draftLabel="บันทึกฉบับร่าง"
            confirmTitle="ยืนยันส่งขออนุมัติ"
            confirmDescription="ข้อมูลจะถูกส่งไปรออนุมัติจาก CEO หลังจากยืนยันแล้วจะไม่สามารถแก้ไขได้จนกว่าจะได้รับผลอนุมัติ"
            draftConfirmTitle="ตรวจสอบข้อมูลฉบับร่าง"
            draftConfirmDescription="ข้อมูลจะถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้ภายหลัง"
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<PdProductPriceTableRow>
          title="รายการตั้งค่าราคากลาง"
          subtitle="ข้อมูลราคากลางทั้งหมด"
          icon={FaMoneyBillWave}
          columns={columns}
          data={pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Price Config ID, หมายเหตุ..."
            />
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
        onSuccess={(id) => updateField("design_style_id", id)}
      />
    </div>
  );
};

export default PriceSetup;
