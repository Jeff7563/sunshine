import {
  LuCreditCard,
  LuBox,
  LuFileDiff,
  LuFileText,
  LuPercent,
  LuReceipt,
  LuScale,
  LuSettings,
  LuShoppingCart,
  LuTruck,
} from 'react-icons/lu';
import type { TabItem, DocumentCodesByTab } from '../types';

export const FALLBACK_BRANCH_CODE = 'BKK';
export const FALLBACK_DOCUMENT_CODE = 'XX';

export const tabs: TabItem[] = [
  { id: 'transfer', label: 'โอนย้าย/ประวัติ', icon: LuFileText },
  { id: 'car-reg', label: 'ทะเบียนรถ', icon: LuTruck },
  { id: 'stock', label: 'สต็อกรถ', icon: LuBox },
  { id: 'fine', label: 'เบี้ยปรับ', icon: LuCreditCard },
  { id: 'cashier', label: 'เครื่องเก็บเงิน', icon: LuReceipt },
  { id: 'law', label: 'กฎหมาย', icon: LuScale },
  { id: 'interest', label: 'อัตราดอกเบี้ย', icon: LuPercent },
  { id: 'sales', label: 'หมวดการขาย', icon: LuShoppingCart },
  { id: 'receipt', label: 'ใบเสร็จรับเงิน', icon: LuReceipt },
  { id: 'tax', label: 'ใบกำกับภาษี', icon: LuSettings },
  { id: 'debt', label: 'หมวดใบลดหนี้', icon: LuFileDiff },
];

export const INITIAL_DOCUMENT_CODES: DocumentCodesByTab = {
  transfer: [
    { id: 1, label: 'รหัสเอกสารโอนย้ายระหว่างสาขา',  code: 'MT', run: true  },
    { id: 2, label: 'รหัสเอกสารประวัติการโอนย้าย',    code: 'MH', run: true  },
    { id: 3, label: 'รหัสเอกสารรับคืนจากโอนย้าย',     code: 'MR', run: true  },
  ],
  'car-reg': [
    { id: 1, label: 'รหัสเอกสารจดทะเบียนรถใหม่', code: 'RG', run: true  },
    { id: 2, label: 'รหัสเอกสารโอนทะเบียน',       code: 'RT', run: true  },
    { id: 3, label: 'รหัสเอกสารต่อภาษีทะเบียน',   code: 'RV', run: true  },
  ],
  stock: [
    { id: 1, label: 'รหัสเอกสารรับรถเข้าสต็อก', code: 'SR', run: true  },
    { id: 2, label: 'รหัสเอกสารย้ายคลังสินค้า',  code: 'SM', run: true  },
    { id: 3, label: 'รหัสเอกสารปรับยอดสต็อก',    code: 'SA', run: false },
  ],
  fine: [
    { id: 1, label: 'รหัสเอกสารเบี้ยปรับค้างชำระ', code: 'FP', run: true  },
    { id: 2, label: 'รหัสเอกสารยกเว้นเบี้ยปรับ',   code: 'FE', run: true  },
    { id: 3, label: 'รหัสเอกสารปรับยอดเบี้ยปรับ',  code: 'FA', run: false },
  ],
  cashier: [
    { id: 1, label: 'รหัสเอกสารเปิดเครื่องเก็บเงิน', code: 'CO', run: true },
    { id: 2, label: 'รหัสเอกสารปิดเครื่องเก็บเงิน',  code: 'CC', run: true },
    { id: 3, label: 'รหัสเอกสารสรุปยอดเงินสด',        code: 'CS', run: true },
  ],
  law: [
    { id: 1, label: 'รหัสเอกสารติดตามคดี',    code: 'LT', run: true  },
    { id: 2, label: 'รหัสเอกสารแจ้งดำเนินคดี', code: 'LN', run: true  },
    { id: 3, label: 'รหัสเอกสารปิดคดี',        code: 'LC', run: false },
  ],
  interest: [
    { id: 1, label: 'รหัสเอกสารกำหนดอัตราดอกเบี้ยใหม่',  code: 'IN', run: true  },
    { id: 2, label: 'รหัสเอกสารปรับอัตราดอกเบี้ยพิเศษ', code: 'IS', run: true  },
    { id: 3, label: 'รหัสเอกสารยกเลิกอัตราดอกเบี้ย',    code: 'IC', run: false },
  ],
  sales: [
    { id: 1, label: 'รหัสเอกสารอนุมัติการขาย', code: 'SP', run: true  },
    { id: 2, label: 'รหัสเอกสารโปรโมชั่นการขาย', code: 'SM', run: true  },
    { id: 3, label: 'รหัสเอกสารคืนยอดขาย',       code: 'SR', run: false },
  ],
  receipt: [
    { id: 1, label: 'รหัสใบเสร็จรับเงินสด',  code: 'RC', run: true  },
    { id: 2, label: 'รหัสใบเสร็จรับเงินโอน', code: 'RT', run: true  },
    { id: 3, label: 'รหัสใบเสร็จรับเงินเช็ค', code: 'RQ', run: false },
  ],
  tax: [
    { id: 1,  label: 'รหัสนำหน้าใบกำกับเงินจอง',        code: 'TR', run: true  },
    { id: 2,  label: 'รหัสนำหน้าใบกำกับขายสด',           code: 'TC', run: true  },
    { id: 3,  label: 'รหัสนำหน้าใบกำกับขายไฟแนนซ์',     code: 'TF', run: true  },
    { id: 4,  label: 'รหัสนำหน้าใบกำกับขายผ่อน',         code: 'TH', run: true  },
    { id: 5,  label: 'รหัสนำหน้าใบกำกับค่างวด',          code: 'TP', run: false },
    { id: 6,  label: 'รหัสนำหน้าใบกำกับขายส่ง',          code: 'TA', run: true  },
    { id: 7,  label: 'รหัสนำหน้าใบกำกับอุปกรณ์เสริม',   code: 'TT', run: true  },
    { id: 8,  label: 'รหัสนำหน้าใบกำกับค่าอื่นๆ',        code: 'TO', run: true  },
    { id: 9,  label: 'รหัสนำหน้าเอกสารหยุด Vat',         code: 'SV', run: true  },
    { id: 10, label: 'รหัสนำหน้าเอกสารยกเลิกหยุด Vat',  code: 'CV', run: true  },
    { id: 11, label: 'รหัสนำหน้าใบกำกับเงินมัดจำ',       code: 'TV', run: true  },
  ],
  debt: [
    { id: 1, label: 'รหัสใบลดหนี้ค่างวด',           code: 'DN', run: true  },
    { id: 2, label: 'รหัสใบลดหนี้ค่าส่วนลดพิเศษ',   code: 'DS', run: true  },
    { id: 3, label: 'รหัสใบลดหนี้ยกเลิกรายการ',     code: 'DC', run: false },
  ],
};

