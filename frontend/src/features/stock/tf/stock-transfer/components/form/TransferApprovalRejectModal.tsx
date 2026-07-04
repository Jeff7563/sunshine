import { useEffect, useMemo, useState } from 'react';
import { TbBan, TbSearch } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import { useRejectionReason } from '@/features/parameters/setup-rejection-reasons/hooks/useRejectionReason';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';

export interface RejectReasonSelection {
  reasonId: string;
  reasonLabel: string;
}

interface TransferApprovalRejectModalProps {
  open: boolean;
  items: StockTransferItem[];
  onClose: () => void;
  onConfirm: (selection: RejectReasonSelection | null) => void;
  onEditItemReason?: (item: StockTransferItem) => void;
  reasonOverrides?: Record<number, RejectReasonSelection>;
  preserveSelectionOnClose?: boolean;
  isSubmitting?: boolean;
}

export default function TransferApprovalRejectModal({
  open,
  items,
  onClose,
  onConfirm,
  onEditItemReason,
  reasonOverrides = {},
  preserveSelectionOnClose = false,
  isSubmitting = false,
}: TransferApprovalRejectModalProps) {
  const [search, setSearch] = useState('');
  const [selectedReasonId, setSelectedReasonId] = useState('');
  const { data: reasons, loading: loadingReasons } = useRejectionReason();

  useEffect(() => {
    if (!open) {
      setSearch('');
      if (!preserveSelectionOnClose) {
        setSelectedReasonId('');
      }
    }
  }, [open, preserveSelectionOnClose]);

  const activeReasons = useMemo(
    () => reasons.filter((reason) => reason.is_active !== false),
    [reasons],
  );

  const filteredReasons = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return activeReasons;

    return activeReasons.filter(
      (reason) =>
        reason.name.toLowerCase().includes(query) ||
        reason.reason_code.toLowerCase().includes(query) ||
        (reason.description?.toLowerCase().includes(query) ?? false),
    );
  }, [activeReasons, search]);

  const selectedReason = activeReasons.find((reason) => String(reason.id) === selectedReasonId);
  const totalVehicles = useMemo(
    () => items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0),
    [items],
  );
  const useCompactLayout = items.length >= 6;
  const itemsMissingReason = useMemo(
    () => items.filter((item) => !reasonOverrides[item.id] && !selectedReason),
    [items, reasonOverrides, selectedReason],
  );

  const handleConfirm = () => {
    if (!selectedReason && itemsMissingReason.length > 0) return;
    onConfirm(
      selectedReason
        ? {
            reasonId: String(selectedReason.id),
            reasonLabel: `[${selectedReason.reason_code}] ${selectedReason.name}`,
          }
        : null,
    );
  };

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="ปฏิเสธรายการโอนย้ายที่เลือก"
      subtitle={
        useCompactLayout
          ? `${items.length} ใบ · ${totalVehicles} คัน`
          : `${items.length} ใบ · ${totalVehicles} คัน · เลือกเหตุผลและตรวจสอบรายการก่อนยืนยัน`
      }
      icon={<TbBan className="w-5 h-5" />}
      widthClass="max-w-[min(1320px,96vw)]"
      compactOverlay
      compactChrome={useCompactLayout}
      bodyClassName="lg:overflow-hidden lg:flex lg:flex-col"
      footer={
        <>
          <div className={useCompactLayout ? 'min-w-0' : 'flex flex-col'}>
            {useCompactLayout ? (
              <BodyText className="text-xs text-slate-600 truncate">
                {selectedReason
                  ? `เหตุผลหลัก: [${selectedReason.reason_code}] ${selectedReason.name} · ${items.length.toLocaleString('th-TH')} ใบ / ${totalVehicles.toLocaleString('th-TH')} คัน`
                  : itemsMissingReason.length === 0
                    ? `กำหนดเหตุผลรายใบครบแล้ว · ${items.length.toLocaleString('th-TH')} ใบ / ${totalVehicles.toLocaleString('th-TH')} คัน`
                    : `ยังขาดเหตุผล ${itemsMissingReason.length.toLocaleString('th-TH')} ใบ · ${items.length.toLocaleString('th-TH')} ใบ / ${totalVehicles.toLocaleString('th-TH')} คัน`}
              </BodyText>
            ) : (
              <>
                <BodyText className="text-sm text-slate-600">
                  {selectedReason
                    ? `เหตุผลหลัก: [${selectedReason.reason_code}] ${selectedReason.name}`
                    : itemsMissingReason.length === 0
                      ? 'กำหนดเหตุผลรายใบครบแล้ว'
                      : `ยังไม่ได้เลือกเหตุผลหลัก และยังขาดเหตุผลรายใบ ${itemsMissingReason.length.toLocaleString('th-TH')} ใบ`}
                </BodyText>
                <BodyText className="text-xs text-slate-500">
                  ปฏิเสธ {items.length.toLocaleString('th-TH')} ใบ / {totalVehicles.toLocaleString('th-TH')} คัน
                </BodyText>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
            >
              ปิด
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={(itemsMissingReason.length > 0 && !selectedReason) || isSubmitting || items.length === 0}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? 'กำลังบันทึก...'
                : `ยืนยันปฏิเสธ ${items.length.toLocaleString('th-TH')} ใบ`}
            </button>
          </div>
        </>
      }
    >
      <div className="flex flex-1 min-h-0 flex-col space-y-4">
        <div className="relative">
          <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ค้นหาเหตุผล..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>

        <div className="flex flex-1 min-h-0 flex-col lg:flex-row rounded-xl border border-slate-200 bg-white overflow-hidden">
          <aside className="w-full lg:w-[320px] shrink-0 flex flex-col bg-slate-50/50 border-b lg:border-b-0 lg:border-r border-slate-200 min-h-[220px] lg:min-h-0">
            <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-white">
              <BodyText className="text-sm font-bold text-slate-800">เหตุผลการปฏิเสธ</BodyText>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <BodyText className="text-xs text-slate-400">
                  {filteredReasons.length.toLocaleString('th-TH')} รายการ
                </BodyText>
                {(selectedReason || Object.keys(reasonOverrides).length > 0) && (
                  <BodyText className="text-[11px] font-medium text-rose-600 truncate">
                    {selectedReason ? 'เลือกเหตุผลหลักแล้ว' : `กำหนดรายใบ ${Object.keys(reasonOverrides).length}`}
                  </BodyText>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0">
              {loadingReasons ? (
                <BodyText className="px-4 py-10 text-sm text-center text-slate-400">กำลังโหลด...</BodyText>
              ) : filteredReasons.length === 0 ? (
                <BodyText className="px-4 py-10 text-sm text-center text-slate-400">
                  ไม่พบเหตุผลที่ตรงกับคำค้นหา
                </BodyText>
              ) : (
                filteredReasons.map((reason) => {
                  const isActive = String(reason.id) === selectedReasonId;
                  return (
                    <button
                      key={reason.id}
                      type="button"
                      onClick={() => setSelectedReasonId(String(reason.id))}
                      className={`w-full px-4 py-3 text-left border-b border-slate-100 transition-colors ${
                        isActive
                          ? 'bg-rose-50/70 text-rose-700'
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <BodyText className="text-sm font-medium">
                        [{reason.reason_code}] {reason.name}
                      </BodyText>
                      {reason.description && (
                        <BodyText className="text-xs text-slate-400 mt-1">
                          {reason.description}
                        </BodyText>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <div className="flex-1 min-w-0 flex flex-col bg-white min-h-0">
            <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="min-w-0">
                <BodyText className="text-sm font-bold text-slate-800">Preview รายการที่จะปฏิเสธ</BodyText>
                <BodyText className="text-xs text-slate-400 mt-0.5">
                  {items.length.toLocaleString('th-TH')} ใบ / {totalVehicles.toLocaleString('th-TH')} คัน
                </BodyText>
              </div>
              <BodyText
                className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                  selectedReason
                    ? 'bg-rose-50 text-rose-700 border-rose-100'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                {selectedReason
                  ? `[${selectedReason.reason_code}] ${selectedReason.name}`
                  : 'ยังไม่ได้เลือกเหตุผล'}
              </BodyText>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0">
              {items.length === 0 ? (
                <BodyText className="px-4 py-10 text-sm text-center text-slate-400">
                  ไม่มีรายการที่จะปฏิเสธ
                </BodyText>
              ) : (
                <div className="divide-y divide-slate-100">
                  {items.map((item, index) => {
                    const overrideReason = reasonOverrides[item.id] || null;
                    const effectiveReasonLabel =
                      overrideReason?.reasonLabel ||
                      (selectedReason ? `[${selectedReason.reason_code}] ${selectedReason.name}` : '');

                    return (
                    <div key={item.id} className="px-4 py-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="min-w-0">
                          <BodyText className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                            เอกสารที่ {index + 1}
                          </BodyText>
                          <BodyText className="text-sm font-semibold text-slate-800 mt-1">
                            {item.transfer_no || '-'}
                          </BodyText>
                          <BodyText className="text-xs text-slate-500 mt-1">
                            วันที่โอนย้าย {item.transfer_date ? formatDateCE(item.transfer_date) : '-'}
                          </BodyText>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                            {item.vehicles?.length || 0} คัน
                          </BodyText>
                          <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100">
                            จะถูกปฏิเสธ
                          </BodyText>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        {overrideReason && (
                          <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-100">
                            เหตุผลรายใบ: {overrideReason.reasonLabel}
                          </BodyText>
                        )}
                        {!overrideReason && selectedReason && (
                          <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                            ใช้เหตุผลหลัก: {effectiveReasonLabel}
                          </BodyText>
                        )}
                        {!overrideReason && !selectedReason && (
                          <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                            ยังไม่ได้กำหนดเหตุผล
                          </BodyText>
                        )}
                      </div>

                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div className="flex flex-wrap gap-2 min-w-0">
                          {(item.vehicles?.length || 0) > 0 ? (
                            <>
                              {item.vehicles.slice(0, 6).map((vehicle, vehicleIndex) => (
                                <BodyText
                                  key={`${vehicle.chassis_no}-${vehicleIndex}`}
                                  className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200"
                                >
                                  {vehicle.chassis_no || '-'}
                                </BodyText>
                              ))}
                              {item.vehicles.length > 6 && (
                                <BodyText className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-500">
                                  + อีก {item.vehicles.length - 6} คัน
                                </BodyText>
                              )}
                            </>
                          ) : (
                            <BodyText className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium bg-slate-50 text-slate-400 border border-slate-200">
                              ไม่มีเลขตัวถัง
                            </BodyText>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onEditItemReason?.(item)}
                          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
                        >
                          {overrideReason ? 'แก้ไขเหตุผลรายใบ' : 'ใส่เหตุผลรายใบ'}
                        </button>
                      </div>
                    </div>
                  );})}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DetailModalShell>
  );
}
