import { useEffect, useMemo, useState } from 'react';
import { TbBan, TbSearch } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { formatDateTimeCE } from '@/features/stock/utils/formatDate';
import { useRejectionReason } from '@/features/parameters/setup-rejection-reasons/hooks/useRejectionReason';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';

interface RepairCancelModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (remark: string) => void;
  item: StockRepairItem | null;
  requestedBy?: string;
  voidDate?: string;
}

export default function RepairCancelModal({
  open,
  onClose,
  onConfirm,
  item,
  requestedBy,
  voidDate,
}: RepairCancelModalProps) {
  const [search, setSearch] = useState('');
  const [selectedReasonId, setSelectedReasonId] = useState<string>('');
  const { data: reasons, loading: loadingReasons } = useRejectionReason();

  useEffect(() => {
    if (!open) {
      setSearch('');
      setSelectedReasonId('');
    }
  }, [open]);

  const activeReasons = useMemo(
    () => reasons.filter((r) => r.is_active !== false),
    [reasons],
  );

  const filteredReasons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeReasons;
    return activeReasons.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.reason_code.toLowerCase().includes(q) ||
        (r.description?.toLowerCase().includes(q) ?? false),
    );
  }, [activeReasons, search]);

  const selectedReason = activeReasons.find((r) => String(r.id) === selectedReasonId);

  const handleConfirm = () => {
    if (!selectedReason) return;
    onConfirm(`[${selectedReason.reason_code}] ${selectedReason.name}`);
    setSelectedReasonId('');
    setSearch('');
  };

  if (!item) return null;

  const infoRows = [
    { label: 'ประเภทเอกสาร', value: 'บันทึกต้นทุนค่าซ่อม' },
    { label: 'เลขที่อ้างอิง', value: item.job_no || '-', highlight: true },
    { label: 'เลขตัวถัง', value: item.chassis_no || '-' },
    { label: 'ยี่ห้อ / รุ่น', value: `${item.brand || '-'} ${item.model_desc || item.model_name || ''}`.trim() },
    { label: 'ผู้ขอยกเลิก', value: requestedBy || 'ไม่ระบุ' },
    { label: 'วันที่ยกเลิก', value: formatDateTimeCE(voidDate ?? new Date()) },
  ];

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="ยกเลิกบันทึกต้นทุนค่าซ่อม"
      subtitle={`${item.job_no} · เลือกเหตุผลทางซ้าย แล้วตรวจสอบข้อมูลก่อนยืนยัน`}
      icon={<TbBan className="w-5 h-5" />}
      widthClass="max-w-[min(960px,94vw)]"
      footer={
        <>
          <span className="text-sm text-zinc-500">
            {selectedReason ? `เหตุผล: [${selectedReason.reason_code}] ${selectedReason.name}` : 'ยังไม่ได้เลือกเหตุผล'}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              ปิด
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedReason}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                selectedReason
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              }`}
            >
              ยืนยันการยกเลิกเอกสาร
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <div className="relative">
          <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาเหตุผลการยกเลิก..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-200 bg-white"
          />
        </div>

        <div className="flex rounded-xl border border-zinc-200 bg-white overflow-hidden min-h-[min(52vh,460px)] max-h-[min(52vh,460px)]">
          <nav className="w-[260px] shrink-0 border-r border-zinc-200 bg-zinc-50/50 overflow-y-auto">
            {loadingReasons ? (
              <p className="text-sm text-zinc-400 text-center py-10 px-4">กำลังโหลด...</p>
            ) : filteredReasons.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-10 px-4">ไม่พบเหตุผลที่ตรงกับคำค้นหา</p>
            ) : (
              filteredReasons.map((reason) => {
                const isActive = String(reason.id) === selectedReasonId;
                return (
                  <button
                    key={reason.id}
                    type="button"
                    onClick={() => setSelectedReasonId(String(reason.id))}
                    className={`w-full flex flex-col items-start gap-0.5 px-3 py-2.5 text-left text-sm transition-colors border-b border-zinc-100/80 ${
                      isActive
                        ? 'bg-white font-semibold text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:bg-white/60'
                    }`}
                  >
                    <span className="truncate w-full">[{reason.reason_code}] {reason.name}</span>
                    {reason.description && (
                      <span className="text-[11px] text-zinc-400 truncate w-full">{reason.description}</span>
                    )}
                  </button>
                );
              })
            )}
          </nav>

          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <div className="shrink-0 px-5 py-3 border-b border-zinc-100 bg-white">
              <p className="text-base font-bold text-zinc-900">ข้อมูลเอกสาร</p>
              <p className="text-xs text-zinc-400 mt-0.5">ตรวจสอบรายละเอียดก่อนยืนยันการยกเลิก</p>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {infoRows.map((row) => (
                <div key={row.label} className="grid grid-cols-[130px_1fr] items-center gap-3">
                  <span className="text-xs font-medium text-zinc-500">{row.label}</span>
                  <div
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-right border ${
                      row.highlight
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : 'bg-zinc-50 text-zinc-800 border-zinc-100'
                    }`}
                  >
                    {row.value}
                  </div>
                </div>
              ))}

              {selectedReason && (
                <div className="mt-4 p-4 rounded-xl border border-amber-200 bg-amber-50/60">
                  <p className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-1">
                    เหตุผลที่เลือก
                  </p>
                  <p className="text-sm font-medium text-amber-900">
                    [{selectedReason.reason_code}] {selectedReason.name}
                  </p>
                  {selectedReason.description && (
                    <p className="text-xs text-amber-700/80 mt-1">{selectedReason.description}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DetailModalShell>
  );
}
