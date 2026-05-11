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
import type { TabItem } from '../types';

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

