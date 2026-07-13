import { TbPrinter, TbMail, TbTool, TbFileInvoice } from 'react-icons/tb';
import type { ToolDefinition } from '@/regionAPI/hooks';

/**
 * รายการ "เครื่องมือ" ทั้งหมดที่มีอยู่จริงในโมดูล sales — ไม่ใช่แค่ที่หน้าใดหน้าหนึ่งใช้
 * ใช้เป็น fullCatalog ให้หน้าต่าง "จัดการเครื่องมือ" ของทุกหน้าในโมดูลนี้เห็นภาพรวมเดียวกัน
 * เมื่อเพิ่มเครื่องมือใหม่ในหน้าไหนของ sales ให้ลงทะเบียนไว้ที่นี่ด้วย
 */
export const SALES_TOOLS_CATALOG: ToolDefinition[] = [
  { id: 'print-quotation', label: 'พิมพ์ใบเสนอราคา', icon: TbPrinter },
  { id: 'send-email-quotation', label: 'ส่งอีเมลใบเสนอราคา', icon: TbMail },
  { id: 'print-booking', label: 'พิมพ์ใบจอง', icon: TbPrinter },
  { id: 'print-sales-order', label: 'พิมพ์ใบสั่งขาย', icon: TbPrinter },
  { id: 'print-sales-finance', label: 'พิมพ์ใบจัดไฟแนนซ์', icon: TbPrinter },
  { id: 'print-installment-contract', label: 'พิมพ์สัญญาเช่าซื้อ', icon: TbPrinter },
  { id: 'print-sales-agent', label: 'พิมพ์ใบขายส่งเอเย่นต์', icon: TbPrinter },
  { id: 'external-work', label: 'งานนอก (External)', icon: TbTool },
  { id: 'installment-table', label: 'ตารางค่างวด', icon: TbFileInvoice },
  { id: 'print-card', label: 'พิมพ์การ์ด', icon: TbPrinter },
  { id: 'print-form', label: 'พิมพ์ Form', icon: TbPrinter },
  { id: 'print-estimate', label: 'พิมพ์ใบประเมินราคา', icon: TbFileInvoice },
];
