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
  transfer: [],
  'car-reg': [],
  stock: [
    { id: 4, label: 'ใบสั่งซื้อสินค้า',         code: 'PO',  run: true  },
    { id: 5, label: 'รหัสเอกสารรับรถเข้าสต็อก', code: 'SR',  run: true  },
    { id: 6, label: 'รหัสเอกสารโอนย้ายรถ',       code: 'TRF', run: true  },
    { id: 7, label: 'รหัสเอกสารย้ายคลังสินค้า',    code: 'TRW', run: true  },
    { id: 8, label: 'รหัสเอกสารส่งซ่อมรถ',       code: 'JOB', run: true  },
    { id: 9, label: 'รหัสเอกสารขอคืนรถ',         code: 'RCL', run: true  },
    { id: 10, label: 'รหัสเอกสารบันทึกต้นทุน',     code: 'CST', run: true  },
  ],
  fine: [],
  cashier: [],
  law: [],
  interest: [],
  sales: [
    { id: 1, label: 'ใบสั่งขายสินค้า', code: 'SO', run: true  },
    { id: 2, label: 'ใบวางบิล',      code: 'INV', run: true  },
  ],
  receipt: [],
  tax: [],
  debt: [],
};

