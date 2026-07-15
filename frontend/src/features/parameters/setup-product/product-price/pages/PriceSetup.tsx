/**
 * Page: ตั้งค่าราคามาตรฐานสินค้า
 *
 * หน้าที่:
 * - แสดงตารางรายการราคา + ฟอร์มเพิ่ม/แก้ไข (แท็บ เงินสด / เงินผ่อน / ประกัน)
 * - นำเข้า/ดาวน์โหลด Excel template
 * - เปิด modal สร้างยี่ห้อ/รุ่น/แบบ inline จากฟอร์ม
 * - บันทึกฉบับร่าง / ส่งขออนุมัติ CEO
 *
 * เชื่อมกับ:
 * - Route: /parameters/setup-product/price
 * - RegionAPI: useProductPricePage, pd_product_price (api, financeCalc)
 * - Components: CashPriceSection, FinancePriceSection, InsuranceSection, modals, excel
 */
import { useState, useMemo } from "react";
import { FaMoneyBillWave } from "react-icons/fa6";
import { TbUpload, TbDownload } from "react-icons/tb";
import * as XLSX from "xlsx";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import StatusBadge from "@/components/data-display/StatusBadge";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import {
  mapFormToUpsertPayload,
  mapRecordToForm,
  useProductPricePage,
} from "@/regionAPI/pd/pd_product_price/controller";
import { calcFinanceDerived } from "@/regionAPI/pd/pd_product_price/financeCalc";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/queries";
import { useInsInsuranceTypes } from "@/regionAPI/ins/ins_insurance_types/queries";
import type { ColumnDefinition } from "@/components";
import type {
  PdProductPriceImportPreviewRow,
  PdProductPriceImportPreviewSheet,
  PdProductPriceRecord,
  PdProductPriceTableRow,
  PdProductPriceApprovalStatus,
  PdProductPriceUpsertPayload,
} from "@/regionAPI/pd/pd_product_price";
import { Alert } from "@/utils/alerts/sweetalert";
import {
  BrandModal,
  ModelModal,
  DesignStyleModal,
  ExcelTemplatePreviewModal,
  ImportPreviewModal,
} from "../components";
import { buildProductPriceConfirmPreview } from "../components/buildConfirmPreview";
import {
  CashPriceSection,
  FinancePriceSection,
  InsuranceSection,
} from "../components/sections";
import type { PriceSectionContext } from "../components/sections/types";
import { downloadExcelTemplate } from "@/regionAPI/pd/pd_product_price/utils/excelTemplates";
import { LineTabs } from "@/components/navigation/LineTabs";

type PriceTabId = "cash" | "finance";

const PRICE_TABS = [
  { id: "cash" as const, label: "เงินสด" },
  { id: "finance" as const, label: "เงินผ่อน" },
];

type ModalTarget = {
  section: PriceSectionContext;
  field: "brand" | "model" | "design";
};

interface PriceSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
  isWizard?: boolean;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("th-TH").format(price);

const PriceSetup = ({ hideTable, hideForm = false }: PriceSetupProps) => {
  const {
    apiData,
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    updateCashField,
    updateFinanceField,
    applyFinanceFromCalculator,
    updateInsuranceField,
    currentPage,
    setCurrentPage,
    submitError,
    isSaving,
    pagedItems,
    totalItems,
    pageSize,
    resetForm,
    handleEdit,
    handleSaveDraft,
    handleSubmitForApproval,
    createPrice,
  } = useProductPricePage();

  const { data: brandData = [] } = usePdProductBrand();
  const { data: submodelData = [] } = usePdProductSubmodel();
  const { data: designData = [] } = usePdProductDesignStyle();
  const { data: productTypeData = [] } = usePdProductType();
  const { data: insuranceTypes = [], createItem: createInsuranceType } =
    useInsInsuranceTypes();

  const productTypeOptions = useMemo(
    () =>
      productTypeData
        .filter((t) => t.is_active !== false)
        .map((t) => ({ value: t.category_id, label: t.category_name })),
    [productTypeData],
  );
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

  const designOptions = useMemo(
    () =>
      designData
        .filter((d) => d.is_active !== false)
        .map((d) => ({ value: d.id, label: d.name })),
    [designData],
  );

  const insuranceTypeOptions = useMemo(
    () =>
      insuranceTypes
        .filter((i) => i.insurance_is_active !== false)
        .map((i) => ({
          value: i.ins_insurance_types_id,
          label: `${i.insurance_type_name} (${i.insurance_type_code})`,
        })),
    [insuranceTypes],
  );

  const [importSheets, setImportSheets] = useState<
    PdProductPriceImportPreviewSheet[]
  >([]);
  const [importFileName, setImportFileName] = useState("");
  const [showTemplatePreview, setShowTemplatePreview] = useState(false);
  const [showImportPreview, setShowImportPreview] = useState(false);
  const [isImportParsing, setIsImportParsing] = useState(false);

  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);
  const [brandModal, setBrandModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [modelModal, setModelModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [designStyleModal, setDesignStyleModal] = useState({
    isOpen: false,
    initialName: "",
  });
  const [priceTab, setPriceTab] = useState<PriceTabId>("cash");

  const confirmPreviewData = useMemo(
    () =>
      buildProductPriceConfirmPreview(formData, priceTab, {
        productTypeOptions,
        brandOptions,
        modelOptions: submodelOptions,
        designOptions,
        insuranceTypeOptions,
      }),
    [
      formData,
      priceTab,
      productTypeOptions,
      brandOptions,
      submodelOptions,
      designOptions,
      insuranceTypeOptions,
    ],
  );

  const handleCreateInsuranceType = async (name: string) => {
    try {
      const code = `INS_${String(Date.now()).slice(-6)}`;
      const res = await createInsuranceType({
        insurance_type_code: code,
        insurance_type_name: name,
        insurance_is_active: true,
      });
      if (res && res.ins_insurance_types_id) {
        updateInsuranceField("theft_pa_1y", res.ins_insurance_types_id);
      }
    } catch (err) {
      console.error("Failed to create insurance type:", err);
    }
  };

  const activeBrandId =
    modalTarget?.section === "finance"
      ? formData.finance.brand_id
      : formData.cash.brand_id;

  const sectionHandlers = (section: PriceSectionContext) => ({
    productTypeOptions,
    brandOptions,
    submodelOptions,
    designOptions,
    onTriggerCreateBrand: (name: string) => {
      setModalTarget({ section, field: "brand" });
      setBrandModal({ isOpen: true, initialName: name });
    },
    onTriggerCreateModel: (name: string) => {
      setModalTarget({ section, field: "model" });
      setModelModal({ isOpen: true, initialName: name });
    },
    onTriggerCreateDesign: (name: string) => {
      setModalTarget({ section, field: "design" });
      setDesignStyleModal({ isOpen: true, initialName: name });
    },
    onModelWithoutBrand: () => {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกยี่ห้อสินค้าก่อนเพิ่มรุ่น");
    },
  });

  const applyModalSuccess = (id: number) => {
    if (!modalTarget) return;
    const { section, field } = modalTarget;
    if (field === "brand") {
      if (section === "cash") updateCashField("brand_id", id);
      else updateFinanceField("brand_id", id);
    } else if (field === "model") {
      if (section === "cash") updateCashField("model_id", id);
      else updateFinanceField("model_id", id);
    } else if (field === "design") {
      if (section === "cash") updateCashField("design_style_id", id);
      else updateFinanceField("design_style_id", id);
    }
    setModalTarget(null);
  };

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

  const parseNumber = (value: unknown) => {
    if (typeof value === "string") {
      value = value.replace(/,/g, "");
    }
    const num = Number(value);
    return Number.isFinite(num) ? num : NaN;
  };

  const parseBoolean = (value: unknown) => {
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
    rows: Record<string, unknown>[],
  ): PdProductPriceImportPreviewRow[] => {
    const getRowValue = (
      row: Record<string, unknown>,
      keys: string[],
    ): string => {
      for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null) {
          return String(row[key]).trim();
        }
      }
      return "";
    };

    const isCashSheet =
      sheetName.includes("สด") || sheetName.toLowerCase().includes("cash");
    const isFinanceSheet =
      sheetName.includes("ผ่อน") ||
      sheetName.includes("ไฟแนนซ์") ||
      sheetName.toLowerCase().includes("finance") ||
      sheetName.toLowerCase().includes("loan");

    const firstPass: PdProductPriceImportPreviewRow[] = rows.map(
      (row, idx): PdProductPriceImportPreviewRow => {
        const rawProductType = getRowValue(row, [
          "ประเภทรถ",
          "product_type",
          "product_type_id",
          "product_type_name",
          "category_id",
          "category_name",
        ]);
        const rawBrand = getRowValue(row, [
          "ยี่ห้อ",
          "brand",
          "brand_id",
          "brand_name",
        ]);
        const rawModel = getRowValue(row, [
          "รุ่น",
          "ชื่อรุ่น",
          "model",
          "model_id",
          "model_name",
        ]);
        const rawDesign = getRowValue(row, [
          "แบบ",
          "รุ่น/แบบ",
          "สไตล์",
          "design",
          "design_id",
          "design_style",
          "design_name",
        ]);
        const rawCashPrice = getRowValue(row, [
          "สดทันที",
          "ราคาสด",
          "sale_include_vat",
        ]);
        const rawFinanceAmount = getRowValue(row, ["ยอดจัด", "finance_amount"]);
        const rawDown = getRowValue(row, ["ดาวน์", "down_payment"]);
        const rawDownPercent = getRowValue(row, ["%ดาวน์", "down_percent"]);
        const rawInterest = getRowValue(row, [
          "ดอกเบี้ย",
          "ดอกเบี้ย 24",
          "interest_rate",
        ]);
        const rawInstallments = getRowValue(row, [
          "จำนวนงวด",
          "24งวด",
          "36งวด",
          "installment_count",
        ]);
        const rawRemark = getRowValue(row, ["หมายเหตุ", "remark"]);
        const rawIsActive = getRowValue(row, ["สถานะ", "is_active", "active"]);

        const productTypeRec = productTypeData.find(
          (t) =>
            String(t.category_name).trim().toLowerCase() ===
              rawProductType.toLowerCase() ||
            String(t.category_id) === rawProductType,
        );
        const productTypeId = productTypeRec
          ? productTypeRec.category_id
          : Number(rawProductType) || null;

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

        const cashPrice = parseNumber(rawCashPrice);
        const financeAmount = parseNumber(rawFinanceAmount);
        const remark = rawRemark;
        const isActive = parseBoolean(rawIsActive);

        const downAmount = parseNumber(rawDown);
        const downPercentRaw = parseNumber(rawDownPercent);
        let downPercent: number | null = Number.isFinite(downPercentRaw)
          ? downPercentRaw
          : null;
        if (
          downPercent == null &&
          Number.isFinite(financeAmount) &&
          financeAmount > 0 &&
          Number.isFinite(downAmount)
        ) {
          downPercent =
            Math.round((downAmount / financeAmount) * 100 * 100) / 100;
        }

        const financeBase = calcFinanceDerived({
          product_type_id: productTypeId,
          brand_id: brandId,
          model_id: modelId,
          design_style_id: designId,
          finance_amount: Number.isFinite(financeAmount) ? financeAmount : null,
          down_payment: null,
          down_percent: downPercent,
          finance_after_down: null,
          interest_rate: Number.isFinite(parseNumber(rawInterest))
            ? parseNumber(rawInterest) * 100
            : null,
          installment_count: Number.isFinite(parseNumber(rawInstallments))
            ? parseNumber(rawInstallments)
            : null,
          installment_amount: null,
          theft_insurance: null,
        });

        const errors: string[] = [];
        if (!productTypeId) errors.push("ไม่พบข้อมูลประเภทรถในระบบ");
        if (!brandId) errors.push("ไม่พบข้อมูลยี่ห้อในระบบ");
        if (!modelId) errors.push("ไม่พบข้อมูลรุ่นในระบบ");
        if (isCashSheet && (!Number.isFinite(cashPrice) || cashPrice <= 0)) {
          errors.push("ราคาสดไม่ถูกต้อง");
        }
        if (
          isFinanceSheet &&
          (!Number.isFinite(financeAmount) || financeAmount <= 0)
        ) {
          errors.push("ยอดจัดไม่ถูกต้อง");
        }

        const rawMapping: Record<string, string> = {};
        headers.forEach((h) => {
          rawMapping[h] =
            row[h] !== undefined && row[h] !== null
              ? String(row[h]).trim()
              : "";
        });

        const record: PdProductPriceRecord = {
          price_id: 0,
          product_type_id: productTypeId,
          brand_id: brandId,
          model_id: modelId,
          design_style_id: designId,
          retail_price_inc_vat: Number.isFinite(cashPrice) ? cashPrice : null,
          remark,
          is_active: isActive,
          cash: {
            product_type_id: productTypeId,
            brand_id: brandId,
            model_id: modelId,
            design_style_id: designId,
            cash_price: Number.isFinite(cashPrice) ? cashPrice : null,
            remark,
          },
          finance: isFinanceSheet ? financeBase : undefined,
        };

        return {
          id: idx + 1,
          excelRow: idx + 2,
          sheetName,
          raw: rawMapping,
          data: record,
          errors,
          isDuplicateInSystem: false,
          isDuplicateInFile: false,
        };
      },
    );

    const matchKey = (data: PdProductPriceRecord) =>
      [
        data.product_type_id,
        data.brand_id,
        data.model_id,
        data.design_style_id,
      ].join("|");

    return firstPass.map((row, idx): PdProductPriceImportPreviewRow => {
      const key = matchKey(row.data);
      const isDuplicateInSystem = apiData.some(
        (item) => matchKey(item) === key,
      );
      const isDuplicateInFile = firstPass.some(
        (otherRow, otherIdx) =>
          idx !== otherIdx && matchKey(otherRow.data) === key,
      );
      return { ...row, isDuplicateInSystem, isDuplicateInFile };
    });
  };

  const importExcelFile = async (file: File) => {
    const lowerName = (file.name || "").toLowerCase();
    if (!lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls")) {
      Alert.warning("ไฟล์ไม่รองรับ", "กรุณาเลือกไฟล์ Excel (.xlsx หรือ .xls)");
      return;
    }
    setIsImportParsing(true);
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

        const headerRows: unknown[][] = XLSX.utils.sheet_to_json(worksheet, {
          range,
          header: 1,
          defval: "",
        });
        const firstHeaderRow = headerRows[0];
        if (!firstHeaderRow || firstHeaderRow.length === 0) continue;

        const headers = firstHeaderRow
          .map((h) => String(h || "").trim())
          .filter(Boolean);
        const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
          worksheet,
          { range, defval: "" },
        );
        if (jsonRows.length === 0) continue;

        const previewRows = buildImportPreviewForSheet(
          sheetName,
          headers,
          jsonRows,
        );
        if (previewRows.length > 0) {
          tempSheets.push({ sheetName, headers, rows: previewRows });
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
    } finally {
      setIsImportParsing(false);
    }
  };

  const removeImportRow = (sheetName: string, id: number) => {
    setImportSheets((prev) =>
      prev
        .map((sheet) => {
          if (sheet.sheetName !== sheetName) return sheet;
          return { ...sheet, rows: sheet.rows.filter((row) => row.id !== id) };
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
        mapFormToUpsertPayload(mapRecordToForm(row.data), "pending"),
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
    { header: "รหัส", key: "price_id", width: "12%" },
    {
      header: "ประเภทรถ",
      key: "product_type_id",
      render: (item) =>
        productTypeOptions.find((opt) => opt.value === item.product_type_id)
          ?.label ?? "-",
    },
    { header: "รหัสยี่ห้อ", key: "brand_id" },
    { header: "รุ่น", key: "model_id" },
    {
      header: "ราคาสด",
      key: "retail_price_inc_vat",
      render: (item) => {
        const price =
          item.cash?.cash_price ?? item.retail_price_inc_vat ?? null;
        return price != null ? formatPrice(price) : "-";
      },
    },
    {
      header: "ยอดจัด",
      key: "finance_amount",
      render: (item) => {
        const amount = item.finance?.finance_amount;
        return amount != null ? formatPrice(amount) : "-";
      },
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
            onClick={() => setShowImportPreview(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-100 transition"
          >
            <TbUpload className="h-4 w-4" />
            นำเข้า Excel
          </button>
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
        isParsing={isImportParsing}
        onFileSelected={importExcelFile}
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

          <div className="mb-3 border-b border-gray-100">
            <LineTabs
              tabs={PRICE_TABS}
              activeTab={priceTab}
              onChange={(id) => setPriceTab(id as PriceTabId)}
              className="static top-auto z-0 px-0 pt-0 shrink-0 [&_button]:px-4 [&_button]:py-2.5"
            />
          </div>

          {priceTab === "cash" && (
            <CashPriceSection
              cash={formData.cash}
              onCashFieldChange={updateCashField}
              {...sectionHandlers("cash")}
            />
          )}
          {priceTab === "finance" && (
            <FinancePriceSection
              finance={formData.finance}
              onFinanceFieldChange={updateFinanceField}
              onApplyFromCalculator={applyFinanceFromCalculator}
              priceRecords={apiData}
              {...sectionHandlers("finance")}
            />
          )}

          <InsuranceSection
            insurance={formData.insurance}
            onInsuranceFieldChange={updateInsuranceField}
            insuranceTypeOptions={insuranceTypeOptions}
            onTriggerCreateInsuranceType={handleCreateInsuranceType}
          />

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-gray-100">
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
            formData={confirmPreviewData}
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

      <BrandModal
        isOpen={brandModal.isOpen}
        onClose={() => {
          setBrandModal((p) => ({ ...p, isOpen: false }));
          setModalTarget(null);
        }}
        initialName={brandModal.initialName}
        onSuccess={(id) => {
          applyModalSuccess(id);
          setBrandModal((p) => ({ ...p, isOpen: false }));
        }}
      />

      <ModelModal
        isOpen={modelModal.isOpen}
        onClose={() => {
          setModelModal((p) => ({ ...p, isOpen: false }));
          setModalTarget(null);
        }}
        initialName={modelModal.initialName}
        brandId={Number(activeBrandId)}
        onSuccess={(id) => {
          applyModalSuccess(id);
          setModelModal((p) => ({ ...p, isOpen: false }));
        }}
      />

      <DesignStyleModal
        isOpen={designStyleModal.isOpen}
        onClose={() => {
          setDesignStyleModal((p) => ({ ...p, isOpen: false }));
          setModalTarget(null);
        }}
        initialName={designStyleModal.initialName}
        onSuccess={(id) => {
          applyModalSuccess(id);
          setDesignStyleModal((p) => ({ ...p, isOpen: false }));
        }}
      />
    </div>
  );
};

export default PriceSetup;
