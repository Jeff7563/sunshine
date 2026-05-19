import { IconType } from 'react-icons';
import { FaBoxOpen, FaShoppingCart, FaGift, FaCog, FaSearch, FaTools, FaShieldAlt } from 'react-icons/fa';

/**
 * Interface สำหรับ Endpoint แต่ละตัวในระบบ
 */
export interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  description: string;
  sampleData?: any;
}

/**
 * Interface สำหรับหน้าย่อย (Sub-Module) ในแต่ละหมวด
 */
export interface AppSubModule {
  id: string;
  name: string;
  description: string;
  endpoints: Endpoint[];
}

/**
 * Interface สำหรับโมดูลหลักของระบบ
 */
export interface AppModule {
  id: string;
  name: string;
  icon: IconType;
  description: string;
  subModules: AppSubModule[];
}

/**
 * ศูนย์รวมการตั้งค่าโมดูลทั้งหมดสำหรับระบบ Monitor
 * อ้างอิงตามโครงสร้างโฟลเดอร์ features และไฟล์ Api.ts จริงในโปรเจกต์
 */
export const MODULE_CONFIGS: AppModule[] = [
  {
    id: 'stock',
    name: 'คลังสินค้า (Stock)',
    icon: FaBoxOpen,
    description: 'จัดการสต็อกรถ, การรับรถ, โอนย้าย และการซ่อมแซม',
    subModules: [
      {
        id: 'receive',
        name: 'รับรถ (Receive)',
        description: 'จัดการการนำรถเข้าสต็อกและใบกำกับภาษี',
        endpoints: [
          { method: 'GET', url: '/stock/receives', description: 'ดึงรายการใบรับรถทั้งหมด' },
          { method: 'POST', url: '/stock/receives', description: 'สร้างใบรับรถใหม่' },
          { method: 'PUT', url: '/stock/receives/:id', description: 'แก้ไขใบรับรถ' },
          { method: 'DELETE', url: '/stock/receives/:id', description: 'ลบใบรับรถ' }
        ]
      },
      {
        id: 'transfer',
        name: 'โอนย้าย (Transfer)',
        description: 'จัดการการโอนรถระหว่างสาขาและคลัง',
        endpoints: [
          { method: 'GET', url: '/stock/transfers', description: 'รายการโอนย้ายทั้งหมด' },
          { method: 'POST', url: '/stock/transfers', description: 'สร้างใบโอนย้าย' },
          { method: 'DELETE', url: '/stock/transfers/:id', description: 'ยกเลิกใบโอนย้าย' }
        ]
      },
      {
        id: 'repair',
        name: 'ซ่อมแซม (Repair)',
        description: 'บันทึกการซ่อมแซมและเปลี่ยนอะไหล่',
        endpoints: [
          { method: 'GET', url: '/stock/repairs', description: 'รายการส่งซ่อมทั้งหมด' },
          { method: 'POST', url: '/stock/repairs', description: 'เปิดใบสั่งซ่อมใหม่' }
        ]
      },
      {
        id: 'cost',
        name: 'ต้นทุน (Cost)',
        description: 'จัดการต้นทุนรถและค่าใช้จ่ายเพิ่มเติม',
        endpoints: [
          { method: 'GET', url: '/stock/costs', description: 'ดึงรายการต้นทุนทั้งหมด' },
          { method: 'POST', url: '/stock/costs', description: 'บันทึกต้นทุนใหม่' },
          { method: 'PUT', url: '/stock/costs/:id', description: 'แก้ไขต้นทุน' },
          { method: 'DELETE', url: '/stock/costs/:id', description: 'ลบต้นทุน' }
        ]
      },
      {
        id: 'recall',
        name: 'เรียกคืน (Recall)',
        description: 'จัดการรายการเรียกคืนรถจาก HQ',
        endpoints: [
          { method: 'GET', url: '/stock/recalls', description: 'รายการเรียกคืนทั้งหมด' },
          { method: 'PUT', url: '/stock/recalls/:id', description: 'อัปเดตรายการเรียกคืน' },
          { method: 'DELETE', url: '/stock/recalls/:id', description: 'ลบรายการเรียกคืน' },
          { method: 'POST', url: '/stock/recalls/clear-all', description: 'ล้างประวัติเรียกคืน' }
        ]
      },
      {
        id: 'report',
        name: 'รายงาน (Report)',
        description: 'ระบบรายงานสรุปสต็อกและสถิติต่างๆ',
        endpoints: [
          { method: 'GET', url: '/stock/reports/inventory', description: 'รายงานสินค้าคงเหลือ' },
          { method: 'GET', url: '/stock/reports/receive', description: 'รายงานการรับรถ' },
          { method: 'GET', url: '/stock/reports/transfer', description: 'รายงานการโอนย้าย' },
          { method: 'GET', url: '/stock/reports/in-transit', description: 'รายงานรถค้างส่ง' }
        ]
      },
      {
        id: 'extras',
        name: 'งานเพิ่มเติม (Extras)',
        description: 'จัดการอุปกรณ์เสริมและงานเพิ่มเติม',
        endpoints: [
          { method: 'GET', url: '/stock/extras', description: 'รายการงานเพิ่มเติม' }
        ]
      }
    ]
  },
  {
    id: 'inquiry',
    name: 'งานสอบถาม (Inquiry)',
    icon: FaSearch,
    description: 'ค้นหาประวัติรถและสถานะสต็อกต่างๆ',
    subModules: [
      {
        id: 'inq-items',
        name: 'สินค้าคงคลัง (Real)',
        description: 'ตรวจสอบสถานะสินค้าคงคลังปัจจุบัน (Real API)',
        endpoints: [
          { method: 'GET', url: '/stock/items', description: 'รายการสินค้าทั้งหมด' },
          { method: 'GET', url: '/stock/items/:id', description: 'รายละเอียดสินค้า' }
        ]
      },
      {
        id: 'inq-conditions',
        name: 'สอบถามตามเงื่อนไข',
        description: 'ค้นหารถตามยี่ห้อ รุ่น สี และสถานะ (Mock)',
        endpoints: [
          { method: 'GET', url: '/inquiry/mock/search-conditions', description: '[MOCK] ค้นหาตามเงื่อนไข' }
        ]
      },
      {
        id: 'inq-receiving',
        name: 'ตามวันที่รับรถ',
        description: 'ตรวจสอบรถที่เข้าระบบตามช่วงวันที่รับ (Mock)',
        endpoints: [
          { method: 'GET', url: '/inquiry/mock/search-receiving', description: '[MOCK] ค้นหาตามวันที่รับ' }
        ]
      },
      {
        id: 'inq-transit',
        name: 'รถระหว่างทาง',
        description: 'ตรวจสอบสถานะรถที่กำลังโอนย้าย (Mock)',
        endpoints: [
          { method: 'GET', url: '/inquiry/mock/in-transit', description: '[MOCK] ดึงรายการรถระหว่างทาง' }
        ]
      },
      {
        id: 'inq-sellable',
        name: 'รถพร้อมขาย',
        description: 'ตรวจสอบรถที่มีสถานะว่างและพร้อมจำหน่าย (Mock)',
        endpoints: [
          { method: 'GET', url: '/inquiry/mock/sellable', description: '[MOCK] รายการรถพร้อมขาย' }
        ]
      }
    ]
  },
  {
    id: 'ac',
    name: 'จัดการบัญชี & สิทธิ์ (AC)',
    icon: FaShieldAlt,
    description: 'จัดการบัญชีผู้ใช้งาน, สิทธิ์การเข้าถึง และบทบาทผู้ใช้',
    subModules: [
      {
        id: 'ac-accounts',
        name: 'จัดการบัญชี (Accounts)',
        description: 'จัดการ Username และสถานะการใช้งาน',
        endpoints: [
          { method: 'GET', url: '/ac/accounts', description: 'ดึงรายการบัญชีทั้งหมด' },
          { method: 'POST', url: '/ac/accounts', description: 'สร้างบัญชีใหม่' },
          { method: 'PUT', url: '/ac/accounts/:id', description: 'แก้ไขข้อมูลบัญชี' },
          { method: 'DELETE', url: '/ac/accounts/:id', description: 'ลบบัญชีผู้ใช้' }
        ]
      },
      {
        id: 'ac-permissions',
        name: 'สิทธิ์การใช้งาน (Permissions)',
        description: 'จัดการเมนูและบทบาท (Roles)',
        endpoints: [
          { method: 'GET', url: '/ac/menus', description: 'รายการเมนูทั้งหมด' },
          { method: 'GET', url: '/ac/roles', description: 'รายการบทบาททั้งหมด' },
          { method: 'POST', url: '/ac/mgmt/grant-permission', description: 'บันทึกการปรับเปลี่ยนสิทธิ์' }
        ]
      }
    ]
  },
  {
    id: 'administration',
    name: 'การดูแลระบบ (Admin)',
    icon: FaTools,
    description: 'มอนิเตอร์ระบบ Authentication และงานบำรุงรักษา',
    subModules: [
      {
        id: 'auth-monitor',
        name: 'การยืนยันตัวตน (Auth)',
        description: 'มอนิเตอร์การ Login และ Profile',
        endpoints: [
          { method: 'POST', url: '/auth/login', description: 'ทดสอบระบบ Login' },
          { method: 'GET', url: '/auth/profile', description: 'ตรวจสอบ User Profile API' },
          { method: 'POST', url: '/auth/logout', description: 'ทดสอบระบบ Logout' }
        ]
      }
    ]
  },
  {
    id: 'sales',
    name: 'งานขาย (Sales)',
    icon: FaShoppingCart,
    description: 'จัดการใบจองและงานขายรถ (สถานะ: Mock)',
    subModules: [
      {
        id: 'sales-main',
        name: 'ระบบงานขาย',
        description: 'จัดการข้อมูลการขายและใบกำกับภาษี (Mocked)',
        endpoints: [
          { method: 'GET', url: '/sales/mock/booking', description: '[MOCK] รายการใบจอง' },
          { method: 'POST', url: '/sales/mock/invoice', description: '[MOCK] ออกใบกำกับภาษีขาย' }
        ]
      }
    ]
  },
  {
    id: 'premiums',
    name: 'ของแถม (Premiums)',
    icon: FaGift,
    description: 'จัดการสต็อกของแถมและรายงาน (สถานะ: Mock)',
    subModules: [
      {
        id: 'prem-reports',
        name: 'รายงานของแถม',
        description: 'ตรวจสอบของแถมค้างจ่ายและความเคลื่อนไหว (Mocked)',
        endpoints: [
          { method: 'GET', url: '/premiums/mock/reports', description: '[MOCK] รายงานสรุปของแถม' }
        ]
      }
    ]
  },
  {
    id: 'parameters',
    name: 'ตั้งค่า (Parameters)',
    icon: FaCog,
    description: 'จัดการข้อมูลพื้นฐานและ Master Data ทั้งหมด',
    subModules: [
      {
        id: 'param-branch',
        name: 'สาขา (Branches)',
        description: 'ตั้งค่ารายละเอียดและพิกัดสาขา',
        endpoints: [
          { method: 'GET', url: '/parameters/branches', description: 'รายการสาขาทั้งหมด' },
          { method: 'POST', url: '/parameters/branches', description: 'เพิ่มสาขาใหม่' },
          { method: 'PUT', url: '/parameters/branches/:id', description: 'แก้ไขข้อมูลสาขา' },
          { method: 'DELETE', url: '/parameters/branches/:id', description: 'ลบข้อมูลสาขา' }
        ]
      },
      {
        id: 'param-vendor-company',
        name: 'เจ้าหนี้ (Vendor Companies)',
        description: 'จัดการข้อมูลเจ้าหนี้ / บริษัทคู่ค้า',
        endpoints: [
          { method: 'GET', url: '/company/vendors', description: 'ดึงรายการผู้ขาย/เจ้าหนี้ทั้งหมด' },
          { 
            method: 'POST', 
            url: '/company/vendors', 
            description: 'เพิ่มข้อมูลผู้ขาย/เจ้าหนี้ใหม่',
            sampleData: {
              "vendor_name": "ABC Supplier Co., Ltd.",
              "address": "Bangkok",
              "phone_no": "02-123-4567",
              "email": "ap@abc.com",
              "credit_term_days": 30,
              "vendor_type": "COMPANY",
              "account_code": "AP-001",
              "customer_ref_id": null,
              "tax_id": "1234567890123",
              "org_type": "HQ",
              "branch_no": "",
              "default_payment_method": "CASH",
              "remark": "",
              "is_active": true
            }
          },
          { 
            method: 'PUT', 
            url: '/company/vendors/:id', 
            description: 'แก้ไขข้อมูลผู้ขาย/เจ้าหนี้',
            sampleData: {
              "vendor_name": "ABC Supplier Co., Ltd. (Updated)",
              "address": "Bangkok Office",
              "phone_no": "02-123-4567",
              "email": "ap@abc.com",
              "credit_term_days": 30,
              "vendor_type": "COMPANY",
              "account_code": "AP-001",
              "customer_ref_id": null,
              "tax_id": "1234567890123",
              "org_type": "HQ",
              "branch_no": "",
              "default_payment_method": "CASH",
              "remark": "",
              "is_active": true
            }
          },
          { method: 'DELETE', url: '/company/vendors/:id', description: 'ลบข้อมูลผู้ขาย/เจ้าหนี้' }
        ]
      },
      {
        id: 'param-name-prefix',
        name: 'คำนำหน้าชื่อ (Name Prefixes)',
        description: 'จัดการข้อมูลคำนำหน้าชื่อ',
        endpoints: [
          { method: 'GET', url: '/api/ctm/name-prefixes', description: 'ดึงรายการคำนำหน้าชื่อทั้งหมด' },
          { method: 'POST', url: '/api/ctm/name-prefixes', description: 'เพิ่มคำนำหน้าชื่อใหม่' },
          { method: 'PUT', url: '/api/ctm/name-prefixes/:id', description: 'แก้ไขคำนำหน้าชื่อ' },
          { method: 'DELETE', url: '/api/ctm/name-prefixes/:id', description: 'ลบคำนำหน้าชื่อ' }
        ]
      },
      {
        id: 'param-warehouse',
        name: 'คลังสินค้า (Warehouses)',
        description: 'ตั้งค่าคลังสินค้าภายในแต่ละสาขา',
        endpoints: [
          { method: 'GET', url: '/stock/warehouses', description: 'ดึงรายการคลังทั้งหมด' },
          { method: 'POST', url: '/stock/warehouses', description: 'เพิ่มคลังใหม่' },
          { method: 'PUT', url: '/stock/warehouses/:id', description: 'แก้ไขคลังสินค้า' }
        ]
      },
      {
        id: 'param-product',
        name: 'ข้อมูลสินค้า (Product Data)',
        description: 'จัดการยี่ห้อ รุ่น และสีรถ',
        endpoints: [
          { method: 'GET', url: '/products/brands', description: 'รายการยี่ห้อ (Brands)' },
          { method: 'GET', url: '/products/models', description: 'รายการรุ่น (Models)' },
          { method: 'GET', url: '/products/colors', description: 'รายการสี (Colors)' }
        ]
      }
    ]
  }
];
