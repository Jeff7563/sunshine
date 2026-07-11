import { TbDownload, TbFileDescription } from 'react-icons/tb';
import ModalFrame from '@/components/ui/Modal/ModalFrame';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/core/format';
import type { ProductSalesRequest } from '@/regionAPI/sl/sl_checker_site_visit/types';
import { StatusBadge } from './StatusBadge';
import { Alert } from '@/utils/alerts/sweetalert';

interface RequestDetailModalProps {
  open: boolean;
  item: ProductSalesRequest | null;
  onClose: () => void;
}

function downloadRequestSummary(item: ProductSalesRequest) {
  const lines = [
    'รายละเอียดใบคำขอ',
    '================',
    `เลขที่คำขอ: ${item.requestNo}`,
    `วันที่ยื่น: ${formatDate(item.requestDate)}`,
    `ชื่อลูกค้า: ${item.customerName}`,
    item.shopName ? `ร้านค้า: ${item.shopName}` : null,
    `เบอร์โทร: ${item.phone}`,
    `ที่อยู่: ${item.address}`,
    `ประเภทการขาย: ${item.saleType}`,
    item.financeCompany ? `บริษัทไฟแนนซ์: ${item.financeCompany}` : null,
    `เงินดาวน์: ฿${item.DownPayment.toLocaleString()}`,
    `คะแนนลูกค้า: ${item.customerScore ?? '-'}`,
    `สาขา: ${item.branch}`,
    `สถานะ: ${item.status}`,
  ].filter(Boolean);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${item.requestNo}-รายละเอียดใบคำขอ.txt`;
  a.click();
  URL.revokeObjectURL(url);
  Alert.toast('ดาวน์โหลดใบคำขอแล้ว', 'success');
}

export function RequestDetailModal({ open, item, onClose }: RequestDetailModalProps) {
  if (!open || !item) return null;

  return (
    <ModalFrame
      title="รายละเอียดใบคำขอ"
      subtitle={item.requestNo}
      onClose={onClose}
      maxWidth="md"
      footerContent={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-normal text-gray-600 hover:bg-gray-50 transition-all"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={() => downloadRequestSummary(item)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-500 text-white text-xs font-normal
                       hover:bg-primary-600 transition-all active:scale-95"
          >
            <TbDownload size={15} />
            ดาวน์โหลดใบคำขอ
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
          <div className="p-2 rounded-lg bg-white border border-amber-100 text-amber-600 shrink-0">
            <TbFileDescription size={20} />
          </div>
          <div>
            <SectionTitle as="p" className="text-sm text-gray-900 mb-1">
              รายละเอียดใบคำขอ
            </SectionTitle>
            <BodyText as="p" className="text-xs text-gray-600 leading-relaxed">
              แสดงข้อมูลสรุปของใบคำขอขายสินค้า สามารถดาวน์โหลดเอกสารใบคำขอได้จากปุ่มด้านล่าง
            </BodyText>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              ลูกค้า
            </BodyText>
            <BodyText as="p" className="text-sm text-gray-900">{item.customerName}</BodyText>
            {item.shopName ? (
              <BodyText as="p" className="text-xs text-gray-500 mt-0.5">{item.shopName}</BodyText>
            ) : null}
          </div>
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              สถานะ
            </BodyText>
            <StatusBadge status={item.status} />
          </div>
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              วันที่ยื่น
            </BodyText>
            <BodyText as="p" className="text-sm text-gray-800">{formatDate(item.requestDate)}</BodyText>
          </div>
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              เบอร์โทร
            </BodyText>
            <BodyText as="p" className="text-sm text-gray-800">{item.phone}</BodyText>
          </div>
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              ประเภทการขาย
            </BodyText>
            <BodyText as="p" className="text-sm text-gray-800">{item.saleType}</BodyText>
          </div>
          <div>
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              เงินดาวน์
            </BodyText>
            <BodyText as="p" className="text-sm font-medium text-emerald-600">
              ฿{item.DownPayment.toLocaleString()}
            </BodyText>
          </div>
          <div className="sm:col-span-2">
            <BodyText as="p" className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">
              สาขา
            </BodyText>
            <BodyText as="p" className="text-sm text-gray-800">{item.branch}</BodyText>
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}
