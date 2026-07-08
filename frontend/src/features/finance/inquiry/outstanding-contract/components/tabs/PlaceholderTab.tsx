import { IMPLEMENTED_TABS } from '../../constants';
import type { OutstandingContractTabId } from '../../types';

interface PlaceholderTabProps {
  tabId: OutstandingContractTabId;
}

const TAB_LABELS: Record<OutstandingContractTabId, string> = {
  outstanding: 'ยอดค้างชำระ',
  product: 'รายละเอียดสินค้า',
  contract: 'รายละเอียดสัญญา',
  payments: 'รายการรับชำระเงิน',
  buyer: 'รายละเอียดผู้ซื้อ',
  guarantor: 'รายละเอียดผู้ค้ำ',
  'status-change': 'เปลี่ยนสถานะสัญญา',
  'other-debtor': 'ลูกหนี้อื่น',
  collection: 'การติดตามหนี้',
  legal: 'กฎหมาย',
  suspension: 'ตารางรายการพักชำระหนี้',
};

const PlaceholderTab = ({ tabId }: PlaceholderTabProps) => {
  if (IMPLEMENTED_TABS.has(tabId)) return null;

  return (
    <div className="px-6 py-16 text-center">
      <p className="text-zinc-600 font-semibold">{TAB_LABELS[tabId]}</p>
      <p className="text-sm text-zinc-400 mt-2">กำลังพัฒนา</p>
    </div>
  );
};

export default PlaceholderTab;
