import { IconType } from 'react-icons';
import {
  FaBoxOpen, FaShoppingCart, FaGift, FaCog, FaSearch, FaTools,
  FaShieldAlt, FaUserTie, FaBuilding, FaUniversity, FaFileAlt,
  FaShoppingBag, FaUserShield, FaIdCard, FaFileInvoiceDollar,
} from 'react-icons/fa';

export interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  description: string;
  sampleData?: any;
}

export interface AppSubModule {
  id: string;
  name: string;
  description: string;
  endpoints: Endpoint[];
}

export interface AppModule {
  id: string;
  name: string;
  icon: IconType;
  description: string;
  subModules: AppSubModule[];
}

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
          { method: 'DELETE', url: '/stock/receives/:id', description: 'ลบใบรับรถ' },
        ],
      },
      {
        id: 'transfer',
        name: 'โอนย้าย (Transfer)',
        description: 'จัดการการโอนรถระหว่างสาขาและคลัง',
        endpoints: [
          { method: 'GET', url: '/stock/transfers', description: 'รายการโอนย้ายทั้งหมด' },
          { method: 'POST', url: '/stock/transfers', description: 'สร้างใบโอนย้าย' },
          { method: 'DELETE', url: '/stock/transfers/:id', description: 'ยกเลิกใบโอนย้าย' },
        ],
      },
      {
        id: 'repair',
        name: 'ซ่อมแซม (Repair)',
        description: 'บันทึกการซ่อมแซมและเปลี่ยนอะไหล่',
        endpoints: [
          { method: 'GET', url: '/stock/repairs', description: 'รายการส่งซ่อมทั้งหมด' },
          { method: 'POST', url: '/stock/repairs', description: 'เปิดใบสั่งซ่อมใหม่' },
        ],
      },
      {
        id: 'cost',
        name: 'ต้นทุน (Cost)',
        description: 'จัดการต้นทุนรถและค่าใช้จ่ายเพิ่มเติม',
        endpoints: [
          { method: 'GET', url: '/stock/costs', description: 'ดึงรายการต้นทุนทั้งหมด' },
          { method: 'POST', url: '/stock/costs', description: 'บันทึกต้นทุนใหม่' },
          { method: 'PUT', url: '/stock/costs/:id', description: 'แก้ไขต้นทุน' },
          { method: 'DELETE', url: '/stock/costs/:id', description: 'ลบต้นทุน' },
        ],
      },
      {
        id: 'report',
        name: 'รายงาน (Report)',
        description: 'ระบบรายงานสรุปสต็อกและสถิติต่างๆ',
        endpoints: [
          { method: 'GET', url: '/stock/reports/inventory', description: 'รายงานสินค้าคงเหลือ' },
          { method: 'GET', url: '/stock/reports/receive', description: 'รายงานการรับรถ' },
          { method: 'GET', url: '/stock/reports/transfer', description: 'รายงานการโอนย้าย' },
          { method: 'GET', url: '/stock/reports/in-transit', description: 'รายงานรถค้างส่ง' },
        ],
      },
    ],
  },
  {
    id: 'inquiry',
    name: 'งานสอบถาม (Inquiry)',
    icon: FaSearch,
    description: 'ค้นหาประวัติรถและสถานะสต็อกต่างๆ',
    subModules: [
      {
        id: 'inq-items',
        name: 'สินค้าคงคลัง',
        description: 'ตรวจสอบสถานะสินค้าคงคลังปัจจุบัน',
        endpoints: [
          { method: 'GET', url: '/stock/items', description: 'รายการสินค้าทั้งหมด' },
          { method: 'GET', url: '/stock/items/:id', description: 'รายละเอียดสินค้า' },
          { method: 'GET', url: '/inquiry/ui/search-conditions', description: 'ค้นหาตามเงื่อนไข' },
          { method: 'GET', url: '/inquiry/ui/search-receiving', description: 'ค้นหาตามวันที่รับ' },
          { method: 'GET', url: '/inquiry/ui/in-transit', description: 'รายการรถระหว่างทาง' },
          { method: 'GET', url: '/inquiry/ui/sellable', description: 'รายการรถพร้อมขาย' },
        ],
      },
    ],
  },
  {
    id: 'sales',
    name: 'งานขาย (Sales)',
    icon: FaShoppingCart,
    description: 'จัดการระบบขายและใบจองรถ',
    subModules: [
      {
        id: 'sales-orders',
        name: 'ใบจองรถ (Sales Booking)',
        description: 'จัดการข้อมูลใบจอง',
        endpoints: [
          { method: 'GET', url: '/sales/orders', description: 'รายการใบจองทั้งหมด' },
          { method: 'POST', url: '/sales/orders', description: 'สร้างใบจองใหม่' },
          { method: 'GET', url: '/sales/orders/:id', description: 'รายละเอียดใบจอง' },
          { method: 'GET', url: '/api/sales/dashboard/cases', description: 'ข้อมูล Dashboard Cases' },
        ],
      },
    ],
  },
  {
    id: 'ctm',
    name: 'ลูกค้า (CTM)',
    icon: FaUserTie,
    description: 'จัดการข้อมูลลูกค้าและโปรไฟล์',
    subModules: [
      {
        id: 'ctm-master',
        name: 'ข้อมูลลูกค้า (Master)',
        description: 'ลูกค้าและข้อมูลอ้างอิง',
        endpoints: [
          { method: 'GET', url: '/api/ctm/customers', description: 'รายการลูกค้าทั้งหมด' },
          { method: 'GET', url: '/api/ctm/name-prefixes', description: 'คำนำหน้าชื่อ' },
          { method: 'GET', url: '/api/ctm/party-types', description: 'ประเภทบุคคล' },
        ],
      },
      {
        id: 'ctm-lookups',
        name: 'ข้อมูล Lookup',
        description: 'ตารางอ้างอิงสำหรับลูกค้า',
        endpoints: [
          { method: 'GET', url: '/api/ctm/customer-activities', description: 'กิจกรรมลูกค้า' },
          { method: 'GET', url: '/api/ctm/customer-address-types', description: 'ประเภทที่อยู่' },
          { method: 'GET', url: '/api/ctm/customer-age-ranges', description: 'ช่วงอายุ' },
          { method: 'GET', url: '/api/ctm/customer-careers', description: 'อาชีพ' },
          { method: 'GET', url: '/api/ctm/customer-occupation-groups', description: 'กลุ่มอาชีพ' },
          { method: 'GET', url: '/api/ctm/customer-citizen-card-types', description: 'ประเภทบัตรประชาชน' },
          { method: 'GET', url: '/api/ctm/customer-collaterals', description: 'หลักทรัพย์ค้ำประกัน' },
          { method: 'GET', url: '/api/ctm/customer-complimentary-items', description: 'ของแถม' },
          { method: 'GET', url: '/api/ctm/customer-grades', description: 'เกรดลูกค้า' },
          { method: 'GET', url: '/api/ctm/customer-groups', description: 'กลุ่มลูกค้า' },
          { method: 'GET', url: '/api/ctm/customer-identification-card-types', description: 'ประเภทบัตรแสดงตัว' },
          { method: 'GET', url: '/api/ctm/customer-income-ranges', description: 'ช่วงรายได้' },
          { method: 'GET', url: '/api/ctm/customer-marital-statuses', description: 'สถานภาพสมรส' },
          { method: 'GET', url: '/api/ctm/customer-nationalities', description: 'สัญชาติ' },
          { method: 'GET', url: '/api/ctm/customer-residential-types', description: 'ประเภทที่อยู่อาศัย' },
          { method: 'GET', url: '/api/doc/contract-status-types', description: 'ประเภทสถานะสัญญา' },
        ],
      },
    ],
  },
  {
    id: 'og',
    name: 'องค์กร (OG)',
    icon: FaBuilding,
    description: 'จัดการสาขา บริษัท และพนักงาน',
    subModules: [
      {
        id: 'og-setup',
        name: 'ตั้งค่าองค์กร',
        description: 'ข้อมูลบริษัทและการตั้งค่า',
        endpoints: [
          { method: 'GET', url: '/api/og-main-company', description: 'ข้อมูลบริษัทหลัก' },
          { method: 'GET', url: '/api/og-prefixes-company', description: 'คำนำหน้าบริษัท' },
          { method: 'GET', url: '/api/og-set-insurverse-company', description: 'บริษัทประกัน' },
          { method: 'GET', url: '/api/og-setup-finance-company', description: 'บริษัทไฟแนนซ์' },
          { method: 'GET', url: '/api/og-vendors', description: 'รายการเจ้าหนี้/คู่ค้า' },
        ],
      },
    ],
  },
  {
    id: 'bk',
    name: 'ธนาคาร (BK)',
    icon: FaUniversity,
    description: 'จัดการข้อมูลธนาคารและไฟแนนซ์',
    subModules: [
      {
        id: 'bk-bank',
        name: 'ข้อมูลธนาคาร',
        description: 'ประเภทธนาคารและบัญชีบริษัท',
        endpoints: [
          { method: 'GET', url: '/api/bk-bank-company-type', description: 'ประเภทธนาคาร' },
          { method: 'GET', url: '/api/bk-bank-company-type/active', description: 'ประเภทธนาคารที่ใช้งาน' },
        ],
      },
    ],
  },
  {
    id: 'doc',
    name: 'เอกสาร (DOC)',
    icon: FaFileAlt,
    description: 'จัดการเอกสารและแบบฟอร์ม',
    subModules: [
      {
        id: 'doc-files',
        name: 'ไฟล์เอกสาร',
        description: 'รูปภาพและไฟล์แนบเอกสาร',
        endpoints: [
          { method: 'GET', url: '/api/doc/images', description: 'รายการรูปภาพเอกสาร' },
          { method: 'GET', url: '/api/doc/contract-status-types', description: 'ประเภทสถานะสัญญา' },
        ],
      },
    ],
  },
  {
    id: 'pr',
    name: 'จัดซื้อ (PR)',
    icon: FaShoppingBag,
    description: 'จัดการใบขอซื้อและงานจัดซื้อ',
    subModules: [
      {
        id: 'pr-freebie',
        name: 'ของสมนาคุณ (Freebie)',
        description: 'จัดการของแถมและสมนาคุณ',
        endpoints: [
          { method: 'GET', url: '/api/pr-freebie', description: 'รายการของสมนาคุณทั้งหมด' },
          { method: 'GET', url: '/api/pr-freebie/active', description: 'ของสมนาคุณที่ใช้งาน' },
        ],
      },
    ],
  },
  {
    id: 'premiums',
    name: 'ของแถม (Premiums)',
    icon: FaGift,
    description: 'จัดการสต็อกของแถมและรายงาน',
    subModules: [
      {
        id: 'prem-reports',
        name: 'รายงานของแถม',
        description: 'รายงานสรุปของแถมค้างจ่าย',
        endpoints: [
          { method: 'GET', url: '/premiums/ui/reports', description: 'รายงานสรุปของแถม' },
        ],
      },
    ],
  },
  {
    id: 'parameters',
    name: 'ตั้งค่า (Parameters)',
    icon: FaCog,
    description: 'จัดการข้อมูลพื้นฐานและ Master Data',
    subModules: [
      {
        id: 'param-org',
        name: 'องค์กรและสาขา',
        description: 'ตั้งค่าสาขา คลังสินค้า และข้อมูลพื้นฐาน',
        endpoints: [
          { method: 'GET', url: '/parameters/branches', description: 'รายการสาขา' },
          { method: 'POST', url: '/parameters/branches', description: 'เพิ่มสาขา' },
          { method: 'PUT', url: '/parameters/branches/:id', description: 'แก้ไขสาขา' },
          { method: 'DELETE', url: '/parameters/branches/:id', description: 'ลบสาขา' },
          { method: 'GET', url: '/api/stock/warehouses', description: 'รายการคลังสินค้า' },
          { method: 'POST', url: '/api/stock/warehouses', description: 'เพิ่มคลังสินค้า' },
          { method: 'PUT', url: '/api/stock/warehouses/:id', description: 'แก้ไขคลังสินค้า' },
        ],
      },
      {
        id: 'param-product',
        name: 'ข้อมูลสินค้า',
        description: 'ยี่ห้อ รุ่น และสีรถ',
        endpoints: [
          { method: 'GET', url: '/products/brands', description: 'รายการยี่ห้อ' },
          { method: 'GET', url: '/products/models', description: 'รายการรุ่น' },
          { method: 'GET', url: '/products/colors', description: 'รายการสี' },
        ],
      },
    ],
  },
  {
    id: 'rbac',
    name: 'สิทธิ์ผู้ใช้ (RBAC)',
    icon: FaUserShield,
    description: 'จัดการสิทธิ์และการเข้าถึงระบบ',
    subModules: [
      {
        id: 'rbac-roles',
        name: 'บทบาทและสิทธิ์',
        description: 'จัดการ Roles, Permissions และ Menus',
        endpoints: [
          { method: 'GET', url: '/api/rbac/roles', description: 'รายการบทบาท' },
          { method: 'GET', url: '/api/rbac/roles/assign-permissions', description: 'กำหนดสิทธิ์บทบาท' },
          { method: 'GET', url: '/api/rbac/permissions', description: 'รายการสิทธิ์ทั้งหมด' },
          { method: 'GET', url: '/api/rbac/actions', description: 'รายการ Actions' },
          { method: 'GET', url: '/api/rbac/resources', description: 'รายการ Resources' },
          { method: 'GET', url: '/api/rbac/menus', description: 'รายการเมนู' },
          { method: 'GET', url: '/api/rbac/menus/assign-permissions', description: 'กำหนดสิทธิ์เมนู' },
          { method: 'GET', url: '/api/rbac/modules', description: 'รายการโมดูล' },
          { method: 'GET', url: '/api/rbac/matrix', description: 'Matrix สิทธิ์' },
        ],
      },
      {
        id: 'rbac-users',
        name: 'ผู้ใช้งาน',
        description: 'จัดการผู้ใช้และการมอบหมายบทบาท',
        endpoints: [
          { method: 'GET', url: '/api/rbac/users', description: 'รายการผู้ใช้' },
          { method: 'GET', url: '/api/rbac/users/assign-roles', description: 'กำหนดบทบาทผู้ใช้' },
          { method: 'GET', url: '/api/rbac/user-permissions/bulk', description: 'สิทธิ์ผู้ใช้แบบ Bulk' },
        ],
      },
    ],
  },
  {
    id: 'ac',
    name: 'จัดการบัญชี (AC)',
    icon: FaShieldAlt,
    description: 'จัดการบัญชีผู้ใช้งานและบทบาท',
    subModules: [
      {
        id: 'ac-accounts',
        name: 'บัญชีผู้ใช้งาน',
        description: 'จัดการ Username และสถานะ',
        endpoints: [
          { method: 'GET', url: '/ac/accounts', description: 'รายการบัญชีทั้งหมด' },
          { method: 'POST', url: '/ac/accounts', description: 'สร้างบัญชีใหม่' },
          { method: 'PUT', url: '/ac/accounts/:id', description: 'แก้ไขบัญชี' },
          { method: 'DELETE', url: '/ac/accounts/:id', description: 'ลบบัญชี' },
          { method: 'GET', url: '/ac/menus', description: 'รายการเมนู' },
          { method: 'GET', url: '/ac/roles', description: 'รายการบทบาท' },
          { method: 'POST', url: '/ac/mgmt/grant-permission', description: 'บันทึกการปรับสิทธิ์' },
        ],
      },
    ],
  },
  {
    id: 'th',
    name: 'บัตรประชาชน (TH)',
    icon: FaIdCard,
    description: 'อ่านบัตรประชาชนและข้อมูลภูมิศาสตร์',
    subModules: [
      {
        id: 'th-id-card',
        name: 'อ่านบัตรประชาชน',
        description: 'Endpoints สำหรับอ่านบัตร Thai ID',
        endpoints: [
          { method: 'GET', url: '/api/thai-id-card/read', description: 'อ่านบัตรประชาชน' },
          { method: 'GET', url: '/api/thai-id/read-card', description: 'อ่านบัตร (alternative)' },
          { method: 'GET', url: '/api/thai-id/health', description: 'ตรวจสอบสถานะ card reader' },
          { method: 'GET', url: '/api/th/geographies', description: 'ข้อมูลภูมิศาสตร์ไทย' },
        ],
      },
    ],
  },
  {
    id: 'vat',
    name: 'ภาษี VAT',
    icon: FaFileInvoiceDollar,
    description: 'จัดการข้อมูลภาษีมูลค่าเพิ่ม',
    subModules: [
      {
        id: 'vat-config',
        name: 'ตั้งค่า VAT',
        description: 'ดูและตั้งค่าอัตราภาษี',
        endpoints: [
          { method: 'GET', url: '/api/vat-config', description: 'ค่าตั้งต้น VAT ทั้งหมด' },
          { method: 'GET', url: '/api/vat-config/active', description: 'ค่า VAT ที่ใช้งานอยู่' },
        ],
      },
    ],
  },
  {
    id: 'administration',
    name: 'ระบบ (Admin)',
    icon: FaTools,
    description: 'มอนิเตอร์ Authentication และงานบำรุงรักษา',
    subModules: [
      {
        id: 'auth-monitor',
        name: 'Authentication',
        description: 'ทดสอบและมอนิเตอร์การ Login',
        endpoints: [
          { method: 'POST', url: '/api/auth/login', description: 'ทดสอบระบบ Login' },
          { method: 'GET', url: '/api/auth/profile', description: 'ตรวจสอบ Profile' },
          { method: 'POST', url: '/api/auth/logout', description: 'ทดสอบ Logout' },
        ],
      },
    ],
  },
];
