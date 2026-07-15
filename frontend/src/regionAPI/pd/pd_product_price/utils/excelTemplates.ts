import * as XLSX from "xlsx";

export type TemplateDownloadMode = "all" | "cash" | "finance";

export const CASH_TEMPLATE_SHEET_NAME = "ราคาขายสด";
export const FINANCE_TEMPLATE_SHEET_NAME = "ขายผ่อน";
export const CASH_TEMPLATE_TITLE = "ตารางราคาเงินสด เริ่มใช้ 32 พฤษภาคม 2670";
export const FINANCE_TEMPLATE_TITLE = "ตารางยอดจัด เริ่มใช้ 32 พฤษภาคม 2670";

export const CASH_TEMPLATE_HEADERS = [
  "ประเภทรถ",
  "ยี่ห้อ",
  "รุ่น",
  "แบบ",
  "สดทันที",
] as const;

export const FINANCE_HEADERS = [
  "ประเภทรถ",
  "ยี่ห้อ",
  "รุ่น",
  "แบบ",
  "ยอดจัด",
  "ดาวน์",
  "ดาวน์จริง",
  "%ดาวน์",
  "ยอดจัดหลังดาวน์",
  "ดอกเบี้ย 24",
  "24งวด",
  "ดาวน์",
  "ยอดจัดหลังดาวน์",
  "ดอกเบี้ย 36",
  "36งวด",
  "ดอกเบี้ย 48",
  "48งวด",
  "ดอกเบี้ย 54",
  "54งวด",
  "ประกันรถหาย+PA 1 ปี",
] as const;

// Download file: headers only (no sample data)
export const buildCashPriceTemplateSheet = () => {
  const aoa: any[][] = [
    [CASH_TEMPLATE_TITLE, "", "", "", ""],
    [...CASH_TEMPLATE_HEADERS],
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
  ws["!cols"] = [
    { wch: 16 },
    { wch: 12 },
    { wch: 18 },
    { wch: 26 },
    { wch: 12 },
  ];
  return ws;
};

// Download file: headers only (no sample data)
export const buildFinanceLoanTemplateSheet = () => {
  const aoa: any[][] = [
    [FINANCE_TEMPLATE_TITLE, ...Array(FINANCE_HEADERS.length - 1).fill("")],
    [...FINANCE_HEADERS],
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: FINANCE_HEADERS.length - 1 } },
  ];
  ws["!cols"] = FINANCE_HEADERS.map((h) => ({
    wch: Math.max(10, String(h).length + 2),
  }));
  return ws;
};

export const downloadExcelTemplate = (mode: TemplateDownloadMode) => {
  const wb = XLSX.utils.book_new();
  if (mode === "all" || mode === "cash") {
    XLSX.utils.book_append_sheet(
      wb,
      buildCashPriceTemplateSheet(),
      CASH_TEMPLATE_SHEET_NAME,
    );
  }
  if (mode === "all" || mode === "finance") {
    XLSX.utils.book_append_sheet(
      wb,
      buildFinanceLoanTemplateSheet(),
      FINANCE_TEMPLATE_SHEET_NAME,
    );
  }

  const fileName =
    mode === "cash"
      ? "cash-price-template.xlsx"
      : mode === "finance"
        ? "finance-loan-template.xlsx"
        : "excel-import-templates.xlsx";
  XLSX.writeFile(wb, fileName);
};

