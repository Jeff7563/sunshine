import { TbPrinter, TbFileExport, TbFileInvoice, TbDownload } from 'react-icons/tb';
import type { ToolDefinition } from '@/regionAPI/hooks';

/**
 * รายการเครื่องมือทั้งหมดในโมดูล premiums
 * ใช้เป็น fullCatalog ให้ CustomizableToolsDropdown ของทุกหน้าในโมดูลนี้
 */
export const PREMIUMS_TOOLS_CATALOG: ToolDefinition[] = [
  { id: 'export-excel', label: 'Export to Excel', icon: TbFileExport },
  { id: 'print-form', label: 'พิมพ์ Form', icon: TbPrinter },
  { id: 'print-receipt', label: 'พิมพ์ใบรับ/ใบเบิก', icon: TbFileInvoice },
  { id: 'download-template', label: 'ดาวน์โหลด Template', icon: TbDownload },
];
