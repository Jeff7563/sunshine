import { createPortal } from 'react-dom';
import { TbFileText, TbX } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ContractPreviewModalProps {
  open: boolean;
  onClose: () => void;
  contractNo: string;
  // ในอนาคตสามารถเพิ่ม props ข้อมูลสัญญาจริงจาก API ได้ที่นี่
  customerName?: string;
  contractDate?: string;
  saleType?: string;
  status?: string;
}

const ContractPreviewModal = ({
  open,
  onClose,
  contractNo,
  customerName = 'คุณสมชาย ดีใจ',
  contractDate = '07/05/2026',
  saleType = 'H - เช่าซื้อ',
  status = 'เปิดสัญญาแล้ว'
}: ContractPreviewModalProps) => {
  if (!open) return null;

  const details = [
    { label: 'ประเภทเอกสาร', value: 'สัญญาเช่าซื้อ / เปิดการขาย' },
    { label: 'เลขที่สัญญา (REF)', value: contractNo, highlight: true },
    { label: 'ชื่อลูกค้า', value: customerName },
    { label: 'วันที่เปิดสัญญา', value: contractDate },
    { label: 'ประเภทการขาย', value: saleType },
    { label: 'สถานะสัญญา', value: status, isStatus: true },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">

        {/* Header - Premium Blue Standard */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-900 px-8 py-7 text-white relative">
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-400/30 text-blue-400 shadow-lg shadow-blue-500/20">
                <TbFileText size={26} />
              </div>
              <SectionTitle as="h3" className="text-xl font-semibold tracking-tight text-white">ข้อมูลอ้างอิงสัญญา</SectionTitle>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white/50 hover:text-white"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        {/* Body - V4 Typography */}
        <div className="p-10 space-y-6 bg-white">
          <div className="space-y-4">
            {details.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-6 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                <BodyText as="span" className="text-base font-semibold text-slate-500 shrink-0 uppercase tracking-tight">{item.label}</BodyText>
                <div className={`px-5 py-2.5 rounded-2xl text-base font-semibold flex-1 text-right max-w-[280px] ${item.highlight ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-slate-50/80 text-slate-800'}`}>
                  {item.isStatus ? (
                    <BodyText as="span" className="text-blue-600 flex items-center justify-end gap-2">
                      <BodyText as="span" className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                      {item.value}
                    </BodyText>
                  ) : item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
            <button
              onClick={onClose}
              className="text-base font-semibold text-slate-400 hover:text-slate-600 transition-all"
            >
            </button>
            <button
              onClick={onClose}
              className="px-10 py-3 bg-slate-950 text-white rounded-2xl font-semibold text-base hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-95"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ContractPreviewModal;
