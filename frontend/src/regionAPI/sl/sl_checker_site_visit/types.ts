// ──────────────────────────────────────────────────────────────────────────────
// checker-site-visit / types.ts
// คำอธิบาย: Type definitions สำหรับระบบ Checker Site Visit
// ──────────────────────────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'high';

export type CaseStatus =
  | 'pending_review'      // รอการตรวจสอบ (ยื่นคำขอใหม่)
  | 'pending_visit'       // รอลงพื้นที่ (มอบหมายแล้ว)
  | 'visit_approved'      // ลงพื้นที่สำเร็จ - อนุมัติ
  | 'visit_rejected';     // ลงพื้นที่สำเร็จ - ไม่ผ่าน

export type VisitOutcome = 'approve' | 'disapprove';

export interface GuarantorInfo {
  name: string;
  relationship: string;
  phone: string;
  address: string;
  guarantorAddresses?: string[]; // รายการที่อยู่ผู้ค้ำประกัน
  idCardNo?: string;
  // Field visit information
  visitStatus?: 'Pending' | 'Completed';
  visitOutcome?: VisitOutcome;
  visitNotes?: string;
  visitGpsLat?: number | null;
  visitGpsLng?: number | null;
  visitPhotos?: UploadedPhoto[];
  visitDate?: string;
}

// ── Product Sales Request (ใบคำขอขายสินค้า) ──────────────────────────────────
export interface ProductSalesRequest {
  id: number;
  requestNo: string;           // เลขที่คำขอ
  requestDate: string;         // วันที่ยื่นคำขอ
  customerName: string;        // ชื่อลูกค้า
  shopName?: string;           // ชื่อร้าน/กิจการ (แสดงใน field staff view)
  address: string;             // ที่อยู่
  buyerAddresses?: string[];   // รายการที่อยู่ผู้ซื้อ
  lat?: number;                // ละติจูดเริ่มต้น
  lng?: number;                // ลองจิจูดเริ่มต้น
  phone: string;
  saleType: string;
  customerScore?: number;      // คะแนนลูกค้า
  DownPayment: number;
  branch: string;
  status: CaseStatus;
  riskLevel?: RiskLevel;
  assignedTo?: string;         // ID พนักงานที่รับผิดชอบ
  assignedToName?: string;
  assignedDate?: string;
  remark?: string;
  financeCompany?: string;     // บริษัทไฟแนนซ์
  guarantor?: GuarantorInfo;   // ข้อมูลผู้ค้ำประกัน
}

// ── Site Visit Task (งานลงพื้นที่) ────────────────────────────────────────────
export interface SiteVisitTask extends ProductSalesRequest {
  riskLevel: RiskLevel;
  assignedTo: string;
  assignedToName: string;
  assignedDate: string;
}

// ── Site Visit Result (ผลการลงพื้นที่) ────────────────────────────────────────
export interface SiteVisitResult {
  id?: number;
  taskId: number;
  requestNo: string;
  outcome: VisitOutcome;
  remarks: string;
  photos: UploadedPhoto[];
  gpsLat: number | null;
  gpsLng: number | null;
  submittedBy: string;
  submittedDate: string;
  visitDate?: string;
}

export interface UploadedPhoto {
  id: string;
  url: string;          // object URL หรือ base64
  fileName: string;
  takenAt: string;
}

// ── Assignable Staff ───────────────────────────────────────────────────────────
export interface AssignableStaff {
  id: string;
  name: string;
  role: 'branch_staff' | 'checker';
  branch: string;
  available: boolean;
}
