/**
 * Sales Transactions Movement Types
 *
 * รายการเคลื่อนไหวของการขาย (Sales Transactions Movement)
 * ประกอบด้วย 5 กลุ่มข้อมูลหลัก:
 * 1. Sales Transaction Data (ข้อมูลธุรกรรมหลัก)
 * 2. Vehicle & Inventory Data (ข้อมูลตัวรถและสต็อก)
 * 3. Premiums & Picking Slip Data (ข้อมูลของแถมและการส่งมอบ)
 * 4. Financial & Accounting Data (ข้อมูลสรุปทางการเงิน)
 * 5. CRM & Staff Data (ข้อมูลบุคลากรและลูกค้า)
 */

// ─── Sales Type Enum ─────────────────────────────────────────────────────────────
export enum SalesType {
  CASH = 'cash',                      // ขายสด
  IN_HOUSE_HIRE_PURCHASE = 'in_house_hire_purchase',  // ขายผ่อนร้าน
  FINANCE = 'finance',                // ขายผ่านไฟแนนซ์
  WHOLESALE_AGENT = 'wholesale_agent' // ขายส่งเอเยนต์
}

// ─── Delivery Status ─────────────────────────────────────────────────────────────
export enum DeliveryStatus {
  PENDING_PREPARATION = 'pending_preparation',  // รอเตรียมของ
  DELIVERED = 'delivered',                      // ส่งมอบแล้ว
  CANCELLED = 'cancelled'                       // ยกเลิก
}

// ─── Financial Status ───────────────────────────────────────────────────────────
export enum FinancialStatus {
  AWAITING_DOWN_PAYMENT = 'awaiting_down_payment',    // รอมัดจำ
  AWAITING_FINANCE_TRANSFER = 'awaiting_finance_transfer', // รอโอนเงินไฟแนนซ์
  FULLY_PAID = 'fully_paid'                           // จ่ายครบแล้ว
}

// ─── Vehicle Condition ──────────────────────────────────────────────────────────
export enum VehicleCondition {
  NEW = 'new',       // มือหนึ่ง
  USED = 'used'      // มือสอง/รถเทิร์น
}

// ─── Customer Segment ───────────────────────────────────────────────────────────
export enum CustomerSegment {
  RETAIL = 'retail',           // ทั่วไป
  LOYAL = 'loyal',             // ซื้อซ้ำ
  CORPORATE_FLEET = 'corporate_fleet' // หน่วยงาน/องค์กร
}

// ─── Buying Purpose ──────────────────────────────────────────────────────────────
export enum BuyingPurpose {
  PERSONAL_USE = 'personal_use',           // ใช้ส่วนตัว
  COMMUTING_TO_SCHOOL = 'commuting_to_school', // เที่ยวโรงเรียน
  COMMERCIAL_RIDER = 'commercial_rider'   // รับจ้าง/วิ่งงาน
}

// ─── Group 1: Sales Transaction Data ─────────────────────────────────────────────
export interface SalesTransactionData {
  id?: number;
  invoice_no: string;              // เลขที่เอกสาร/ใบเสร็จ (Auto-generated)
  transaction_datetime: string;    // วันที่และเวลาทำรายการ
  sales_type: SalesType;           // ประเภทการขายหลัก
  finance_contract_ref?: string;   // รหัสอ้างอิงสัญญาไฟแนนซ์
  finance_partner?: string;         // ชื่อบริษัทไฟแนนซ์
  delivery_status: DeliveryStatus; // สถานะการส่งมอบ
  financial_status: FinancialStatus; // สถานะการเงิน
  created_by?: string;
  created_date?: string;
}

// ─── Group 2: Vehicle & Inventory Data ────────────────────────────────────────────
export interface VehicleInventoryData {
  brand: string;                   // ยี่ห้อ
  model: string;                   // รุ่นรถ
  year: number;                    // ปีโมเดล
  color: string;                   // สี
  chassis_no: string;              // เลขตัวถัง (17-digit VIN)
  engine_no: string;               // เลขเครื่องยนต์
  condition: VehicleCondition;     // สถานะรถ ณ วันขาย
  vehicle_cost: number;            // ต้นทุนตัวรถ (Hidden)
  warehouse_id: string;            // รหัสคลังสินค้า/สาขา
  warehouse_name?: string;
}

// ─── Group 3: Premiums & Picking Slip Data ─────────────────────────────────────────
export interface PremiumItem {
  sku: string;                     // รหัสสินค้าของแถม
  name: string;                    // ชื่อรายการของแถม
  cost: number;                    // มูลค่าทุนของแถม (Hidden)
  quantity: number;                // จำนวน
}

export interface PremiumsData {
  // Mandatory Premiums (ภาคบังคับ)
  compulsory_motor_insurance: PremiumItem | null;  // พ.ร.บ.
  registration: PremiumItem | null;                // การจดทะเบียน
  theft_insurance: boolean;                        // ประกันรถยนต์ (Toggle Yes/No)

  // Additional Premiums/Accessories
  additional_premiums: PremiumItem[];             // หมวก, เสื้อแจ็คเก็ต, ชุดฝน, ดิสก์ล็อก ฯลฯ

  // Picking Slip
  picking_slip_no: string;          // เลขที่ใบเบิกสินค้า
}

// ─── Group 4: Financial & Accounting Data ───────────────────────────────────────────
export interface FinancialData {
  msrp: number;                     // ราคารถหน้าร้าน (MSRP)
  discount: number;                  // ส่วนลดการขาย
  net_sale_price: number;           // ราคาขายสุทธิ
  vat_inclusive: boolean;            // VAT Inclusive หรือ Exclusive 7%

  // Hire Purchase / Finance Structure
  actual_down_payment: number;      // เงินมัดจำจริง
  financed_amount: number;          // ยอดโอนให้ไฟแนนซ์
  finance_commission: number;       // ค่าคอมมิชชั่นจากไฟแนนซ์ (Kickback)

  // Subsidies
  manufacturer_subsidies: number;   // เงินอนุมัติสนับสนุนจากผู้ผลิต
}

// ─── Group 5: CRM & Staff Data ────────────────────────────────────────────────────────
export interface CRMStaffData {
  customer_name: string;            // ชื่อ-นามสกุล ลูกค้า
  customer_phone: string;           // เบอร์โทรศัพท์
  salesperson_id: string;           // รหัสพนักงานขาย
  salesperson_name: string;         // ชื่อพนักงานขาย
  referral_broker_id?: string;      // รหัสผู้แนะนำ/นายหน้า
  customer_segment: CustomerSegment; // ประเภทกลุ่มลูกค้า
  buying_purpose: BuyingPurpose;    // จุดประสงค์การซื้อ
}

// ─── Complete Sales Transaction ───────────────────────────────────────────────────────
export interface SalesTransaction extends SalesTransactionData {
  vehicle: VehicleInventoryData;
  premiums: PremiumsData;
  financial: FinancialData;
  crm: CRMStaffData;

  // Computed fields for display
  display_id?: string;              // Invoice/Transaction ID for display
  display_date?: string;            // Formatted transaction date
  display_customer?: string;        // Customer name for table
  display_vehicle?: string;         // Vehicle description for table
}

// ─── Filter Category for Selection Cards ───────────────────────────────────────────
export type SalesCategoryFilter = 'all' | 'cash' | 'in_house' | 'finance' | 'wholesale';

// ─── Mock Category Data for Selection Cards ─────────────────────────────────────────
export interface SalesCategoryData {
  key: SalesCategoryFilter;
  label: string;
  label_en: string;
  icon: any; // IconType from react-icons
  count: number;
  color: 'orange' | 'blue' | 'emerald' | 'purple' | 'gray';
}

// ─── Table Column Type ───────────────────────────────────────────────────────────────
export interface SalesTransactionColumn {
  header: string;
  key: keyof SalesTransaction | string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (transaction: SalesTransaction, index: number) => React.ReactNode;
}

// ─── Detail View Group ──────────────────────────────────────────────────────────────
export type DetailViewGroup =
  | 'transaction'    // Group 1: Sales Transaction Data
  | 'vehicle'        // Group 2: Vehicle & Inventory Data
  | 'premiums'       // Group 3: Premiums & Picking Slip Data
  | 'financial'      // Group 4: Financial & Accounting Data
    | 'crm';          // Group 5: CRM & Staff Data
