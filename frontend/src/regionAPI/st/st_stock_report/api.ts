import api, { type StStockApiResponse } from '../st_stock_shared/api';

/**
 * Phase 4E (2026-07):
 * `StockChassisHistoryEntry` ถูกเปิดให้ยืดหยุ่นไว้ก่อน เพราะ frontend ต้องรองรับ
 * ได้ทั้ง payload แบบ lifecycle โดยตรง และ payload แบบ audit/report ที่บางกว่า
 * ระหว่างที่ฝั่ง backend ยังปรับรูปแบบข้อมูลรวมอยู่
 *
 * ชุด field alias ด้านล่างถูกเพิ่มไว้ตอนทำ 4E เพราะหน้าไทม์ไลน์รายคัน
 * ต้องอ่านข้อมูลจาก report นี้ให้ได้ แม้ชื่อ field ใน response จะยังไม่ตายตัว
 */
export interface StockChassisHistoryEntry {
  id?: number | string;
  type?: string;
  title?: string;
  description?: string;
  status?: string;
  stage?: string;
  event_type?: string; // เพิ่มใช้ใน 4E สำหรับ map ประเภท event จากรูปแบบชื่อ field แบบ snake_case
  eventType?: string; // เพิ่มใช้ใน 4E สำหรับ map ประเภท event จากรูปแบบชื่อ field แบบ camelCase
  event_date?: string; // เพิ่มใช้ใน 4E สำหรับ map วันเกิดเหตุจากรูปแบบ snake_case
  eventDate?: string; // เพิ่มใช้ใน 4E สำหรับ map วันเกิดเหตุจากรูปแบบ camelCase
  date?: string;
  transfer_date?: string;
  approved_date?: string;
  receive_date?: string;
  recall_date?: string;
  record_date?: string;
  created_date?: string;
  created_at?: string;
  doc_no?: string;
  docNo?: string; // เพิ่มใช้ใน 4E สำหรับรองรับเลขเอกสารอีกชื่อหนึ่ง
  ref_no?: string;
  refNo?: string; // เพิ่มใช้ใน 4E สำหรับรองรับเลขอ้างอิงอีกชื่อหนึ่ง
  module_name?: string;
  moduleName?: string; // เพิ่มใช้ใน 4E สำหรับรองรับชื่อโมดูลอีกชื่อหนึ่ง
  performed_by?: string;
  performedBy?: string; // เพิ่มใช้ใน 4E สำหรับรองรับชื่อผู้ดำเนินการอีกชื่อหนึ่ง
  created_by?: string;
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
  amount?: number;
  total_amount_inc_tax?: number; // เพิ่มใช้ใน 4E เพื่อแสดงจำนวนเงินจาก event ต้นทุน/ซ่อม
  note?: string;
  remark?: string;
}

export const stStockReportAPI = {
  getInventory: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/inventory', { params: filters });
    return res.data?.data || [];
  },

  getReceiveSummary: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/receive', { params: filters });
    return res.data?.data || [];
  },

  getTransferSummary: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/transfer', { params: filters });
    return res.data?.data || [];
  },

  getInTransit: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/in-transit', { params: filters });
    return res.data?.data || [];
  },

  getCancelLogs: async (filters?: any): Promise<any[]> => {
    const res = await api.get<StStockApiResponse<any[]>>('/stock/reports/cancel-log', { params: filters });
    return res.data?.data || [];
  },

  getChassisHistory: async (chassisNo: string): Promise<StockChassisHistoryEntry[]> => {
    // Phase 4E: หน้า inquiry timeline เรียก endpoint นี้เป็นแหล่งข้อมูลหลักก่อน
    // แล้วค่อย merge กับเอกสารจริงของแต่ละโมดูล เพื่อให้ผู้ใช้เห็น lifecycle ครบเส้น
    const res = await api.get<StStockApiResponse<StockChassisHistoryEntry[]>>(`/stock/reports/chassis-history/${chassisNo}`);
    return res.data?.data || [];
  },
};
