import {
  TbBuildingWarehouse,
  TbArrowsTransferDown,
  TbArrowBackUp,
  TbMapPin,
  TbCurrencyBaht,
  TbHistory,
  TbChartBar,
  TbClipboardText,
} from 'react-icons/tb';

export type ReportItem = {
  title: string;
  description: string;
  icon: React.ElementType;
  path: string;
  isExcel?: boolean;
  featured?: boolean;
  fieldsCount?: number;
  columns?: string[];
  parameters?: string[];
  estimatedTime?: string;
  primaryTable?: string;
};

export type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  items: ReportItem[];
};

export const reportCategories: ReportCategory[] = [
  {
    id: 'receive',
    categoryLabel: 'ระบบรับสินค้า',
    title: 'รายงานระบบรับสินค้า',
    subtitle: 'ประวัติการรับเข้าและตรวจสอบต้นทุน',
    description: 'รวมรายงานที่เกี่ยวกับการรับสินค้าเข้าสต็อก ทั้งในรูปแบบสรุปรายวัน รายงานต้นทุน และการส่งออกข้อมูลสำหรับงานบัญชี',
    icon: TbBuildingWarehouse,
    items: [
      {
        title: 'รายงานสรุปการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต็อกและตรวจสอบยอดรับรวมแยกตามเจ้าหนี้',
        icon: TbBuildingWarehouse,
        path: '/stock/report/receive-summary',
        featured: true,
        fieldsCount: 8,
        columns: ['วันที่รับสินค้า', 'เลขที่ใบรับสินค้า', 'รหัสเจ้าหนี้', 'ชื่อเจ้าหนี้', 'จำนวนรถ (คัน)', 'ราคาทุนรวม', 'ภาษีมูลค่าเพิ่ม', 'ยอดเงินรวมสุทธิ'],
        parameters: ['ช่วงวันที่รับเข้า', 'คลังสินค้าหลัก', 'ชื่อเจ้าหนี้'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_stock_receive',
      },
      {
        title: 'รายงานรับสินค้า (ราคาทุน)',
        description: 'ตรวจสอบต้นทุนรวมและราคาแยกตามใบกำกับภาษีรถยนต์แต่ละคัน',
        icon: TbCurrencyBaht,
        path: '/stock/report/receive-cost',
        fieldsCount: 8,
        columns: ['เลขตัวถัง (VIN)', 'เลขเครื่องยนต์', 'ยี่ห้อ', 'รุ่นสินค้าย่อย', 'สีรถ', 'ราคาทุนสินค้า', 'ภาษีซื้อ', 'ต้นทุนรวมสุทธิ'],
        parameters: ['ช่วงวันที่รับเข้า', 'ชื่อเจ้าหนี้', 'เลขที่ตัวถังรถ', 'สถานที่เก็บรักษา'],
        estimatedTime: '< 2.0 วินาที',
        primaryTable: 'st_receive_vehicle',
      },
    ],
  },
  {
    id: 'inventory',
    categoryLabel: 'สินค้าคงเหลือ',
    title: 'รายงานระบบสินค้าคงเหลือ',
    subtitle: 'ยอดสต็อกปัจจุบันและสินค้าพร้อมขาย',
    description: 'ตรวจสอบจำนวนรถคงเหลือในคลังสินค้าแต่ละแห่ง แยกตามสถานะและประเภทสินค้า เพื่อการบริหารจัดการสต็อกที่แม่นยำ',
    icon: TbChartBar,
    items: [
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า พร้อมการคำนวณอายุสต็อก',
        icon: TbChartBar,
        path: '/stock/report/inventory',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขตัวถัง (VIN)', 'ยี่ห้อ/รุ่น/แบบรถ', 'สีรถ', 'คลังสินค้าปัจจุบัน', 'สถานะสินค้า', 'วันที่รับเข้าคลัง', 'อายุสต็อก (วัน)'],
        parameters: ['ข้อมูล ณ วันที่', 'คลังสินค้า/โชว์รูม', 'ยี่ห้อ', 'รุ่นสินค้าย่อย', 'สีรถ'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'st_vehicle_inventory',
      },
    ],
  },
  {
    id: 'transfer',
    categoryLabel: 'การโอนย้ายคลัง',
    title: 'รายงานระบบการโอนย้าย',
    subtitle: 'ประวัติการโอนสินค้าและรายการระหว่างทาง',
    description: 'ติดตามการเคลื่อนย้ายสินค้าระหว่างสาขาและคลังสินค้า รวมถึงตรวจสอบสถานะรถที่อยู่ระหว่างการขนส่ง',
    icon: TbArrowsTransferDown,
    items: [
      {
        title: 'รายงานการโอนย้ายสินค้าออกจากสาขา',
        description: 'ตรวจสอบการโอนย้ายรถและอุปกรณ์ไปยังสาขาหรือคลังอื่น',
        icon: TbArrowBackUp,
        path: '/stock/report/receive-transfer',
        fieldsCount: 8,
        columns: ['เลขที่เอกสารโอน', 'วันที่ทำรายการ', 'สาขาต้นทาง', 'สาขาปลายทาง', 'เลขตัวถังรถ', 'ยี่ห้อ/รุ่น', 'สถานะรับโอน', 'วันที่ตอบรับ'],
        parameters: ['วันที่ทำรายการโอน', 'สาขาต้นทาง', 'สาขาปลายทาง', 'สถานะการรับโอน'],
        estimatedTime: '< 2.2 วินาที',
        primaryTable: 'st_transfer_out',
      },
      {
        title: 'รายงานการโอนย้ายระหว่างคลัง',
        description: 'ประวัติการโอนสินค้าคลัง-คลังภายในหน่วยงานและสาขาเดียวกัน',
        icon: TbArrowsTransferDown,
        path: '/stock/report/transfer-warehouse',
        fieldsCount: 7,
        columns: ['เลขที่ใบโอนคลัง', 'วันที่โอนย้าย', 'คลังต้นทาง', 'คลังปลายทาง', 'เลขตัวถังรถ', 'รุ่นรถ/สีรถ', 'ผู้โอน/ผู้ทำรายการ'],
        parameters: ['ช่วงวันที่โอนย้าย', 'คลังสินค้าต้นทาง', 'คลังสินค้าปลายทาง', 'ค้นหาเลขตัวถังรถ'],
        estimatedTime: '< 1.9 วินาที',
        primaryTable: 'st_warehouse_transfer',
      },
      {
        title: 'รายงานสินค้าระหว่างทาง',
        description: 'รายการรถที่กำลังโอนย้ายและยังไม่ได้รับเข้าคลังปลายทาง (In-Transit)',
        icon: TbMapPin,
        path: '/stock/report/in-transit',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขที่ใบโอนย้าย', 'วันที่ส่งออก', 'คลังต้นทาง', 'คลังปลายทางเป้าหมาย', 'เลขตัวถังรถ', 'รุ่นรถ/สีรถ', 'จำนวนวันระหว่างทาง'],
        parameters: ['ข้อมูล ณ วันที่', 'คลังสินค้าต้นทาง', 'คลังสินค้าปลายทาง'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_transfer_in_transit',
      },
      {
        title: 'รายงานการโอนย้ายตามเลขตัวถัง',
        description: 'ตรวจสอบเส้นทางประวัติการโอนย้ายรถแยกรายคันตามเลขตัวถัง (VIN)',
        icon: TbHistory,
        path: '/stock/report/transfer-chassis',
        fieldsCount: 7,
        columns: ['ลำดับเคลื่อนย้าย', 'เลขที่ใบโอน/รับ', 'วันที่เกิดรายการ', 'ประเภทความเคลื่อนไหว', 'คลังต้นทาง', 'คลังปลายทาง', 'ผู้บันทึกข้อมูล'],
        parameters: ['ค้นหาเลขตัวถัง (VIN) (ค้นหาประวัติรายคัน)'],
        estimatedTime: '< 0.8 วินาที',
        primaryTable: 'st_chassis_history',
      },
    ],
  },
  {
    id: 'audit',
    categoryLabel: 'การยกเลิก/ตรวจสอบ',
    title: 'ระบบตรวจสอบและประวัติ',
    subtitle: 'ประวัติการทำรายการและล็อกการยกเลิก',
    description: 'รวบรวมข้อมูลสำหรับการตรวจสอบความถูกต้องของรายการในระบบสต็อก รวมถึงประวัติการยกเลิกเอกสารต่างๆ',
    icon: TbClipboardText,
    items: [
      {
        title: 'รายงานการยกเลิกเอกสารสต็อก',
        description: 'ตรวจสอบประวัติและเหตุผลการยกเลิกเอกสารรับเข้าและโอนย้ายทั้งหมด',
        icon: TbHistory,
        path: '/stock/report/cancel-log',
        fieldsCount: 7,
        columns: ['เลขที่เอกสาร', 'ประเภทเอกสาร', 'วันที่ยกเลิกรายการ', 'ผู้ยกเลิกรายการ', 'เหตุผลการยกเลิก', 'เลขตัวถังรถ', 'รายละเอียดรุ่น/สี'],
        parameters: ['ช่วงวันที่ยกเลิก', 'ประเภทเอกสาร', 'รหัสผู้บันทึกรายการ'],
        estimatedTime: '< 1.3 วินาที',
        primaryTable: 'st_audit_cancel_log',
      },
    ],
  },
];

export const getCategoryColors = (categoryId: string) => {
  switch (categoryId) {
    case 'receive':
      return { hex: '#3b82f6', glow: 'rgba(59, 130, 246, 0.10)' };
    case 'inventory':
      return { hex: '#10b981', glow: 'rgba(16, 185, 129, 0.10)' };
    case 'transfer':
      return { hex: '#f59e0b', glow: 'rgba(245, 158, 11, 0.10)' };
    case 'audit':
      return { hex: '#f43f5e', glow: 'rgba(244, 63, 94, 0.10)' };
    default:
      return { hex: '#64748b', glow: 'rgba(100, 116, 139, 0.10)' };
  }
};
