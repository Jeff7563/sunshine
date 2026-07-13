import { TbPrinter, TbFileExport, TbFileInvoice, TbArrowsLeftRight, TbDownload } from 'react-icons/tb';
import type { ToolDefinition } from '@/regionAPI/hooks';

/**
 * รายการ "เครื่องมือ" ทั้งหมดที่มีอยู่จริงในโมดูล stock — ไม่ใช่แค่ที่หน้าใดหน้าหนึ่งใช้
 * ใช้เป็น fullCatalog ให้หน้าต่าง "จัดการเครื่องมือ" ของทุกหน้าในโมดูลนี้เห็นภาพรวมเดียวกัน
 * เมื่อเพิ่มเครื่องมือใหม่ในหน้าไหนของ stock ให้ลงทะเบียนไว้ที่นี่ด้วย
 */
export const STOCK_TOOLS_CATALOG: ToolDefinition[] = [
  { id: 'export-excel', label: 'Export to Excel', icon: TbFileExport },
  { id: 'print-form', label: 'พิมพ์ Form', icon: TbPrinter },
  { id: 'receipt', label: 'ใบรับสินค้า', icon: TbFileInvoice },
  { id: 'print-transfer', label: 'พิมพ์ใบโอนย้าย', icon: TbArrowsLeftRight },
  { id: 'download-template', label: 'ดาวน์โหลด Template', icon: TbDownload },
];
