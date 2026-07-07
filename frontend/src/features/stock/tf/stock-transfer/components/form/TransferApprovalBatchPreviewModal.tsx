import { useEffect, useMemo, useState } from 'react';
import { TbChecks, TbChevronRight, TbMotorbike } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import ApprovalReviewHeader from './ApprovalReviewHeader';

interface TransferApprovalBatchPreviewModalProps {
  open: boolean;
  items: StockTransferItem[];
  branches: any[];
  warehouses: any[];
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
}

const VehiclePreviewTable = ({ vehicles }: { vehicles: StockTransferItem['vehicles'] }) => (
  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
    <table className="min-w-full border-collapse">
      <thead>
        <tr className="bg-slate-50 border-b border-slate-200">
          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">เลขตัวถัง</th>
          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">ยี่ห้อ / รุ่น</th>
          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">แบบ / สี</th>
          <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">CC</th>
          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">เลขเครื่อง</th>
        </tr>
      </thead>
      <tbody>
        {vehicles.length === 0 ? (
          <tr>
            <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-400">
              ไม่มีรายการรถในเอกสารนี้
            </td>
          </tr>
        ) : (
          vehicles.map((vehicle, index) => (
            <tr key={`${vehicle.chassis_no}-${index}`} className="border-b border-slate-100 last:border-b-0">
              <td className="px-4 py-3 text-sm font-medium text-slate-800">{vehicle.chassis_no || '-'}</td>
              <td className="px-4 py-3 text-sm text-slate-700">
                <div className="flex flex-col">
                  <span className="font-medium">{vehicle.brand || '-'}</span>
                  <span className="text-xs text-slate-500">{vehicle.model_desc || vehicle.model_name || '-'}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-slate-700">
                <div className="flex flex-col">
                  <span>{vehicle.type_code || '-'}</span>
                  <span className="text-xs text-slate-500">{vehicle.color || '-'}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center text-sm text-slate-500 tabular-nums">
                {vehicle.engine_size || '-'}
              </td>
              <td className="px-4 py-3 text-sm text-slate-500">{vehicle.engine_no || '-'}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default function TransferApprovalBatchPreviewModal({
  open,
  items,
  branches,
  warehouses,
  onClose,
  onConfirm,
  isSubmitting = false,
}: TransferApprovalBatchPreviewModalProps) {
  const [activeItemId, setActiveItemId] = useState<number | null>(items[0]?.id ?? null);

  useEffect(() => {
    setActiveItemId(items[0]?.id ?? null);
  }, [items]);

  const totalVehicles = useMemo(
    () => items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0),
    [items],
  );
  const useCompactSidebar = items.length >= 6;

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeItemId) || items[0] || null,
    [activeItemId, items],
  );

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="Preview ก่อนอนุมัติรายการโอนย้าย"
      subtitle={
        useCompactSidebar
          ? `${items.length} ใบ · ${totalVehicles} คัน`
          : `${items.length} ใบ · ${totalVehicles} คัน · ตรวจสอบรายละเอียดทุกใบก่อนยืนยัน`
      }
      icon={<TbChecks className="w-5 h-5" />}
      widthClass="max-w-[min(1400px,98vw)]"
      compactOverlay
      compactChrome={useCompactSidebar}
      bodyClassName="xl:overflow-hidden xl:flex xl:flex-col"
      footer={
        <>
          <div className={useCompactSidebar ? 'min-w-0' : 'flex flex-col'}>
            {useCompactSidebar ? (
              <BodyText className="text-xs font-semibold text-slate-700 truncate">
                พร้อมอนุมัติ {items.length.toLocaleString('th-TH')} ใบ · รวมรถ {totalVehicles.toLocaleString('th-TH')} คัน
              </BodyText>
            ) : (
              <>
                <BodyText className="text-sm font-semibold text-slate-700">
                  พร้อมอนุมัติ {items.length.toLocaleString('th-TH')} ใบ
                </BodyText>
                <BodyText className="text-xs text-slate-500">
                  รวมรถ {totalVehicles.toLocaleString('th-TH')} คัน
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
              onClick={onConfirm}
              disabled={isSubmitting || items.length === 0}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? 'กำลังอนุมัติ...'
                : `ยืนยันอนุมัติ ${items.length.toLocaleString('th-TH')} ใบ`}
            </button>
          </div>
        </>
      }
    >
      <div className="flex flex-1 min-h-0 flex-col xl:flex-row rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white overflow-hidden">
          {activeItem ? (
            <>
              <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                <BodyText className="text-sm font-bold text-slate-800">รายละเอียดเอกสารที่เลือก</BodyText>
                <BodyText className="text-xs text-slate-500 mt-1">
                  เอกสาร `{activeItem.transfer_no || '-'}`
                </BodyText>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 min-h-0">
                <section>
                  <ApprovalReviewHeader formData={activeItem as any} branches={branches} warehouses={warehouses} />
                </section>

                <section className="border-t border-slate-200 pt-4">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <BodyText className="text-sm font-bold text-slate-800">รายการรถในเอกสาร</BodyText>
                      <BodyText className="text-xs text-slate-500 mt-1">
                        เอกสาร `{activeItem.transfer_no || '-'}`
                      </BodyText>
                    </div>
                    <BodyText className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-100">
                      {activeItem.vehicles?.length || 0} คัน
                    </BodyText>
                  </div>
                  <VehiclePreviewTable vehicles={activeItem.vehicles || []} />
                </section>
              </div>
            </>
          ) : (
            <div className="m-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-400">
              ไม่มีรายการให้ preview
            </div>
          )}
        </div>

        <aside className="w-full xl:w-[320px] shrink-0 flex flex-col bg-slate-50/80 border-t xl:border-t-0 xl:border-l border-slate-200 min-h-[220px] min-w-0 xl:min-h-0">
          <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
            <div className="min-w-0">
              <BodyText className="text-sm font-bold text-slate-800">รายการที่เลือก</BodyText>
              <BodyText className="text-xs text-slate-400 mt-0.5">
                {items.length.toLocaleString('th-TH')} ใบ / {totalVehicles.toLocaleString('th-TH')} คัน
              </BodyText>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 min-h-0">
            {items.length === 0 ? (
              <BodyText className="px-4 py-10 text-sm text-center text-slate-400">
                ไม่มีรายการที่เลือก
              </BodyText>
            ) : (
              <div className="space-y-2">
                {items.map((item, index) => {
                  const isActive = item.id === activeItem?.id;
                  const formattedTransferDate = item.transfer_date
                    ? formatDateCE(item.transfer_date)
                    : '-';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveItemId(item.id)}
                      className={`w-full rounded-xl border text-left transition-colors px-3 py-3 ${
                        isActive
                          ? 'border-primary-200 bg-primary-50/70 shadow-sm'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <BodyText className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                            {`เอกสารที่ ${index + 1}`}
                          </BodyText>
                          <BodyText className="text-sm font-semibold text-primary-700 mt-1 truncate">
                            {item.transfer_no || '-'}
                          </BodyText>
                          <BodyText className="text-xs text-slate-500 mt-1">
                            วันที่โอน {formattedTransferDate}
                          </BodyText>
                        </div>
                        <TbChevronRight
                          className={`shrink-0 mt-0.5 transition-transform ${
                            isActive ? 'text-primary-600 translate-x-0.5' : 'text-slate-300'
                          }`}
                          size={18}
                        />
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5">
                          <TbMotorbike size={13} />
                          {item.vehicles?.length || 0} คัน
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </DetailModalShell>
  );
}
