import { IconType } from 'react-icons';
import {
  TbPrinter,
  TbFileInvoice,
  TbFileExport,
  TbArrowsLeftRight,
  TbPlus
} from 'react-icons/tb';

export type ActionType =
  | 'print_form'
  | 'receipt'
  | 'export_excel'
  | 'transfer_form'
  | 'print_booking'      // ใบจอง
  | 'tax_invoice'        // ใบกำกับ
  | 'delivery_note'      // ใบส่งมอบ
  | 'tax_dll'            // tax DLL
  | 'equipment'          // ใบเบิกอุปกรณ์
  | 'approval_sale'      // ใบอนุมัติการขาย
  | 'lease_agreement'    // หนังสือสัญญาเช่าซื้อ
  | 'print_card'         // พิมพ์การ์ด
  | 'print_estimate'     // พิมพ์ใบประเมินราคา
  | 'installment_table' // ตารางค่างวด
  | 'notes'             // หมายเหตุ
  | 'external_work';    // งานนอก + ของแถมอื่นๆ

export interface ActionOption {
  id: ActionType;
  label: string;
  icon: IconType; // เปลี่ยนจาก any เป็น IconType เพื่อความแม่นยำครับ
  color: string;
}

export const DOCUMENT_ACTIONS: ActionOption[] = [
  { id: 'print_form', label: 'พิมพ์ Form', icon: TbPrinter, color: 'bg-blue-500' },
  { id: 'receipt', label: 'ใบรับสินค้า', icon: TbFileInvoice, color: 'bg-primary-500' },
  { id: 'export_excel', label: 'Export to Excel', icon: TbFileExport, color: 'bg-primary-500' },
  { id: 'transfer_form', label: 'ใบโอนย้าย', icon: TbArrowsLeftRight, color: 'bg-indigo-500' },
  { id: 'print_booking', label: 'ใบจอง', icon: TbFileInvoice, color: 'bg-amber-500' },
  { id: 'tax_invoice', label: 'ใบกำกับ', icon: TbFileInvoice, color: 'bg-rose-500' },
  { id: 'delivery_note', label: 'ใบส่งมอบ', icon: TbFileExport, color: 'bg-sky-500' },
  { id: 'tax_dll', label: 'tax DLL', icon: TbFileInvoice, color: 'bg-slate-500' },
  { id: 'equipment', label: 'ใบเบิกอุปกรณ์', icon: TbPlus, color: 'bg-teal-500' },
  { id: 'approval_sale', label: 'ใบอนุมัติการขาย', icon: TbFileInvoice, color: 'bg-purple-500' },
  { id: 'lease_agreement', label: 'หนังสือสัญญาเช่าซื้อ', icon: TbFileInvoice, color: 'bg-cyan-600' },
  { id: 'print_card', label: 'พิมพ์การ์ด', icon: TbPrinter, color: 'bg-pink-500' },
  { id: 'print_estimate', label: 'พิมพ์ใบประเมินราคา', icon: TbFileInvoice, color: 'bg-yellow-500' },
  { id: 'installment_table', label: 'ตารางค่างวด', icon: TbFileInvoice, color: 'bg-indigo-500' },
  { id: 'notes', label: 'หมายเหตุ', icon: TbFileInvoice, color: 'bg-gray-500' },
  { id: 'external_work', label: 'งานนอก + ของแถมอื่นๆ', icon: TbPlus, color: 'bg-primary-600' },
];
