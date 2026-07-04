import type { StockTransferItem, TransferStatus } from './types';
import api, { type StStockApiResponse } from '../st_stock_shared/api';

/**
 * Phase 4D-4F (2026-07):
 * ฝั่ง frontend เริ่มอ่านข้อมูลอนุมัติ/รับโอนจาก payload ของเอกสารโอนย้าย
 * โดยตรง เพื่อให้หน้า approval, receiving, lifecycle popup และ Excel export
 * ใช้แหล่งข้อมูลเดียวกัน
 *
 * เพิ่ม alias แบบ PascalCase ไว้ใน mapper นี้ด้วย เพราะช่วงทำ Phase 4
 * response ที่ได้จาก backend ยังมีทั้งชื่อเก่าและชื่อใหม่ปนกันอยู่
 */
const mapFromBackend = (item: any): StockTransferItem => ({
  id: item.id || item.TransferId,
  approval_no: item.approval_no || item.ApprovalNo, // เพิ่มใน 4D ใช้แสดงเลขอนุมัติในหน้า review / batch preview
  transfer_no: item.transfer_no || item.TransferNo,
  transfer_date: item.transfer_date || item.TransferDate,
  transfer_type: item.transfer_type || item.TransferType,
  from_branch_id: item.from_branch_id,
  from_branch_name: item.from_branch_name, // เพิ่มใช้ใน 4F สำหรับ filter ต้นทางและตาราง history
  to_branch_id: item.to_branch_id,
  to_branch_name: item.to_branch_name, // เพิ่มใช้ใน 4F สำหรับ filter ปลายทางและ popup รายละเอียด
  from_warehouse_id: item.from_warehouse_id,
  from_warehouse_name: item.from_warehouse_name, // เพิ่มใช้ใน 4F สำหรับ filter/ตาราง/export
  to_warehouse_id: item.to_warehouse_id,
  to_warehouse_name: item.to_warehouse_name, // เพิ่มใช้ใน 4F สำหรับ filter/ตาราง/export
  status: item.status,
  transfer_staff_id: item.transfer_staff_id || item.TransferStaffId,
  sender_staff_id: item.sender_staff_id || item.SenderStaffId || item.transfer_staff_id || item.TransferStaffId,
  receiver_staff_id: item.receiver_staff_id || item.ReceiverStaffId, // เพิ่มใน 4D/4F ใช้หน้า receive, history และ lifecycle
  approver_id: item.approver_id || item.ApproverId, // เพิ่มใน 4D/4F ใช้หน้า approval, history และ export
  approved_date: item.approved_date || item.ApprovedDate, // เพิ่มใน 4D/4F ใช้แสดงวันอนุมัติใน history/lifecycle
  recall_no: item.recall_no || item.RecallNo, // เพิ่มไว้เชื่อม context กับหน้า lifecycle
  receive_date: item.receive_date || item.ReceiveDate, // เพิ่มใน 4D/4F ใช้แสดงวันรับโอนและเงื่อนไข completed
  remark: item.remark || item.Remark,
  created_by: item.created_by,
  created_date: item.created_date || item.CreatedDate,
  cancelled_by: item.cancelled_by || item.CancelledBy, // เพิ่มใน 4E ใช้บอกผู้ยกเลิกบน timeline
  cancelled_date: item.cancelled_date || item.CancelledDate, // เพิ่มใน 4E ใช้เรียงเหตุการณ์ยกเลิกบน timeline
  vehicles: Array.isArray(item.vehicles) ? item.vehicles : [],
});

export const stStockTransferAPI = {
  getAll: async (status?: TransferStatus): Promise<StockTransferItem[]> => {
    // Phase 4F: หน้า history ใช้ list นี้โดยตรงทั้งตัวกรองต้นทาง/ปลายทาง,
    // การ export รายการที่เลือก, และ popup ดูรายละเอียดแบบอ่านอย่างเดียว
    const response = await api.get<StStockApiResponse<any[]>>('/stock/transfers', {
      params: { status },
    });
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  getPendingApprovals: async (): Promise<StockTransferItem[]> => {
    const response = await api.get<StStockApiResponse<any[]>>('/stock/transfers/pending-approvals');
    const rows = response.data?.data || [];
    return rows.map(mapFromBackend);
  },

  create: async (data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    const response = await api.post<StStockApiResponse<any>>('/stock/transfers', data);
    const row = response.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการโอนย้ายไม่สำเร็จ');
    return mapFromBackend(row);
  },

  update: async (id: number, data: Partial<StockTransferItem>): Promise<StockTransferItem> => {
    const response = await api.put<StStockApiResponse<any>>(`/stock/transfers/${id}`, data);
    const row = response.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการโอนย้ายไม่สำเร็จ');
    return mapFromBackend(row);
  },

  approve: async (id: number, approvalData: { approved_by: string; vehicles: any[] }): Promise<any> => {
    // Phase 4D: flow อนุมัติยังแยก endpoint เฉพาะ เพื่อให้ backend บันทึกผลอนุมัติ
    // รายคันได้ตรง ๆ โดยไม่ต้องยัด logic ไว้ใน generic update()
    const response = await api.post(`/stock/transfers/${id}/approve`, approvalData);
    return response.data;
  },

  receive: async (id: number, receivingData: { receiver_staff_id: string; receive_date: string }): Promise<any> => {
    // Phase 4D/4F: ข้อมูลผู้รับโอนและวันที่รับโอนถูกนำไปใช้ต่อใน history,
    // lifecycle, และ export ดังนั้น frontend คาดหวังให้ backend persist ทั้งสองฟิลด์นี้
    const response = await api.post(`/stock/transfers/${id}/receive`, receivingData);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/stock/transfers/${id}`);
  },
};
