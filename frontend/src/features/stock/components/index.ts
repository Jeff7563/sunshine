/**
 * ═══ Standardized UI V4 (Global Components) ═══
 * คอมโพเนนต์มาตรฐานที่ดึงมาจากส่วนกลาง (@/components) เพื่อคุมธีม V4 ให้เหมือนกันทั้งระบบ
 */
export { 
    PageHeader,           // ส่วนหัวหน้าจอ (Icon, Title, Breadcrumbs)
    DashboardMainTable,   // ตารางหลักสำหรับหน้า Dashboard/Inquiry
    SummaryCard,          // การ์ดสรุปตัวเลขสถิติ (Total, Success, Pending)
    LookupModal,          // ป๊อปอัพค้นหาข้อมูลมาตรฐาน (ใช้คู่กับตาราง)
    LookupField,          // ช่องกรอกข้อมูลที่คลิกแล้วเปิด LookupModal (แบบต่อท้าย)
    LookupInput,          // อินพุตสำหรับการค้นหาข้อมูล Lookup
    Pagination,           // แถบเลขหน้าสำหรับตาราง (Next, Prev, Page numbers)
    ScrollToTop,          // ปุ่มลอยสำหรับกดกลับขึ้นไปด้านบนหน้าจอ
    EmptyState,           // หน้าจอแสดงเมื่อไม่พบข้อมูล (มีรูปภาพและข้อความประกอบ)
    LoadingSkeleton,      // ตัว Loading พื้นฐาน
    DashboardSkeleton,    // โครงร่าง Loading สำหรับหน้า Dashboard ทั้งหน้า
    Skeleton,             // บล็อก Loading พื้นฐานสำหรับสร้าง Skeleton เอง
    TableSkeleton,        // โครงร่าง Loading สำหรับตาราง
    CardSkeleton,         // โครงร่าง Loading สำหรับการ์ด
    StickyFormHeader,     // ส่วนหัวของฟอร์มที่ติดหนึบ (Sticky) อยู่ด้านบนเสมอ
    InquiryButton,        // ปุ่มกดสำหรับ "สอบถามข้อมูล" (Inquiry)
    SearchBar,            // แถบค้นหาข้อมูล (Input + Search Icon)
    ActionSpeedDial,      // ปุ่มแอ็กชันลอยที่กดแล้วมีเมนูย่อยบานออกมา
    StepFormLayout,       // ส่วนจัดวางฟอร์มแบบมีขั้นตอนการทำงาน
    PageTitle,            // ส่วนหัวข้อหน้าจอแบบมาตรฐาน
    type DateFilterValue, // Types สำหรับ DateFilter
    type DateFilterMode
} from '@/components';

/**
 * ═══ Stock-Specific Components ═══
 * คอมโพเนนต์ที่ออกแบบมาใช้เฉพาะงานในโมดูลสต็อก (Stock Module)
 */
export { default as Modal } from './Modal';                   // ป๊อปอัพทั่วไปที่ใช้ในหน้าสต็อก
export { default as VoidModal } from './VoidModal';
export { default as ContractPreviewModal } from './ContractPreviewModal';
export { default as DocumentActionDropup } from './DocumentActionDropup';
export { VoidInformationBanner } from './VoidInformationBanner';
export { default as AuditLogTimeline } from './AuditLogTimeline';
export { default as StockStickyFormHeader } from './StockStickyFormHeader';
export type { StockNotifySaveConfig } from './StockStickyFormHeader';
export { default as StockFormPageShell } from './StockFormPageShell';
export { default as StockReadonlyLookup } from './StockReadonlyLookup';
export { STOCK_INPUT_CLASS, STOCK_INPUT_READONLY_CLASS, STOCK_TEXTAREA_CLASS } from './stockFormStyles';
export type { StockFormTab } from './StockFormPageShell';
export * from './FormElements';
export { RecordCreatorInfo } from './RecordCreatorInfo';
