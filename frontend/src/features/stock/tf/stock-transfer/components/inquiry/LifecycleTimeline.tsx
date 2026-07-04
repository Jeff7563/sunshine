import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  TbArrowsTransferDown,
  TbBan,
  TbBuildingWarehouse,
  TbChecklist,
  TbCreditCard,
  TbHammer,
  TbHistory,
  TbPackageExport,
  TbRosetteDiscountCheck,
  TbTruckReturn,
} from 'react-icons/tb';
import { Button } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import type {
  VehicleLifecycleEvent,
  VehicleLifecycleEventKind,
  VehicleLifecycleEventStatus,
  VehicleLifecycleStage,
} from '../../lib/vehicleLifecycleTypes';
import LifecycleDetailModal from './LifecycleDetailModal';

interface LifecycleTimelineProps {
  events: VehicleLifecycleEvent[];
}

const stageLabels: Record<VehicleLifecycleStage, string> = {
  receive: 'รับรถ',
  cost: 'ต้นทุน',
  repair: 'ซ่อม',
  transfer: 'โอนย้าย',
  recall: 'เรียกเก็บ',
  approval: 'อนุมัติ',
};

const getEventIcon = (kind: VehicleLifecycleEventKind) => {
  switch (kind) {
    case 'receive':
      return <TbBuildingWarehouse className="text-primary-500" />;
    case 'cost':
      return <TbCreditCard className="text-emerald-500" />;
    case 'repair':
      return <TbHammer className="text-amber-500" />;
    case 'transfer_created':
      return <TbArrowsTransferDown className="text-indigo-500" />;
    case 'transfer_approved':
      return <TbRosetteDiscountCheck className="text-emerald-500" />;
    case 'transfer_rejected':
      return <TbBan className="text-rose-600" />;
    case 'transfer_received':
      return <TbChecklist className="text-sky-500" />;
    case 'recall_created':
      return <TbPackageExport className="text-violet-500" />;
    case 'recall_completed':
      return <TbTruckReturn className="text-primary-500" />;
    case 'recall_cancelled':
      return <TbBan className="text-rose-600" />;
    default:
      return <TbHistory className="text-slate-500" />;
  }
};

const getStatusLabel = (status: VehicleLifecycleEventStatus) => {
  switch (status) {
    case 'completed':
      return 'เสร็จสิ้น';
    case 'pending':
      return 'รอดำเนินการ';
    case 'in_progress':
      return 'กำลังดำเนินการ';
    case 'rejected':
      return 'ปฏิเสธ';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return 'ข้อมูล';
  }
};

type TimelineStatusFilter = 'all' | 'completed' | 'open' | 'rejected';

const matchesStatusFilter = (event: VehicleLifecycleEvent, filter: TimelineStatusFilter) => {
  if (filter === 'all') return true;
  if (filter === 'completed') return event.status === 'completed';
  if (filter === 'open') return event.status === 'pending' || event.status === 'in_progress';
  return event.status === 'rejected' || event.status === 'cancelled';
};

const compareDateAsc = (left?: string, right?: string) => {
  const leftValue = left || '';
  const rightValue = right || '';
  return leftValue.localeCompare(rightValue);
};

const filterButtonClass = (active: boolean) =>
  `inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all ${
    active
      ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
  }`;

const filterOptionClass = (active: boolean) =>
  `flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
    active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
  }`;

const getStatusBadgeClass = (status: VehicleLifecycleEventStatus) => {
  switch (status) {
    case 'completed':
      return {
        wrap: 'text-emerald-700',
        dot: 'bg-emerald-300',
      };
    case 'pending':
      return {
        wrap: 'text-amber-700',
        dot: 'bg-amber-300',
      };
    case 'in_progress':
      return {
        wrap: 'text-sky-700',
        dot: 'bg-sky-300',
      };
    case 'rejected':
    case 'cancelled':
      return {
        wrap: 'text-rose-700',
        dot: 'bg-rose-300',
      };
    default:
      return {
        wrap: 'text-slate-600',
        dot: 'bg-slate-300',
      };
  }
};

const getStageBadgeClass = (stage: VehicleLifecycleStage) => {
  switch (stage) {
    case 'receive':
      return {
        wrap: 'text-slate-900',
        dot: 'bg-emerald-300',
      };
    case 'cost':
      return {
        wrap: 'text-slate-700',
        dot: 'bg-amber-300',
      };
    case 'repair':
      return {
        wrap: 'text-slate-700',
        dot: 'bg-violet-300',
      };
    case 'transfer':
      return {
        wrap: 'text-slate-700',
        dot: 'bg-sky-300',
      };
    case 'recall':
      return {
        wrap: 'text-slate-700',
        dot: 'bg-orange-300',
      };
    case 'approval':
      return {
        wrap: 'text-slate-700',
        dot: 'bg-lime-300',
      };
    default:
      return {
        wrap: 'text-slate-700',
        dot: 'bg-slate-300',
      };
  }
};

const timelineBadgeBase =
  'inline-flex items-center gap-1.5 px-0 py-0 text-[11px] font-semibold';

const LifecycleTimeline: React.FC<LifecycleTimelineProps> = ({ events }) => {
  const [stageFilter, setStageFilter] = useState<'all' | VehicleLifecycleStage>('all');
  const [statusFilter, setStatusFilter] = useState<TimelineStatusFilter>('all');
  const [selectedEvent, setSelectedEvent] = useState<VehicleLifecycleEvent | null>(null);
  const [openFilterMenu, setOpenFilterMenu] = useState<'status' | 'stage' | null>(null);
  const filterBarRef = useRef<HTMLDivElement | null>(null);

  const summary = useMemo(
    () => ({
      completed: events.filter((event) => event.status === 'completed').length,
      pending: events.filter((event) => event.status === 'pending' || event.status === 'in_progress').length,
      rejected: events.filter((event) => event.status === 'rejected' || event.status === 'cancelled').length,
      lastDate: events[0]?.date ? formatDateCE(events[0].date) : '-',
    }),
    [events],
  );

  const stageSummary = useMemo(
    () =>
      (Object.entries(stageLabels) as Array<[VehicleLifecycleStage, string]>).map(([key, label]) => ({
        key,
        label,
        count: events.filter((event) => event.stage === key).length,
      })),
    [events],
  );

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const stageMatched = stageFilter === 'all' || event.stage === stageFilter;
        const statusMatched = matchesStatusFilter(event, statusFilter);
        return stageMatched && statusMatched;
      }),
    [events, stageFilter, statusFilter],
  );
  const timelineEvents = useMemo(
    () => [...filteredEvents].sort((left, right) => compareDateAsc(left.date, right.date)),
    [filteredEvents],
  );

  const hasActiveFilters = stageFilter !== 'all' || statusFilter !== 'all';
  const statusCards = [
    { key: 'all' as const, label: 'ทั้งหมด', count: events.length },
    { key: 'completed' as const, label: 'เสร็จสิ้น', count: summary.completed },
    { key: 'open' as const, label: 'รอ/กำลังทำ', count: summary.pending },
    { key: 'rejected' as const, label: 'ปฏิเสธ/ยกเลิก', count: summary.rejected },
  ];
  const stageOptions = [
    { key: 'all' as const, label: 'ทุกช่วงงาน', count: events.length },
    ...stageSummary.map((item) => ({
      key: item.key,
      label: item.label,
      count: item.count,
    })),
  ];
  const activeStatusOption = statusCards.find((item) => item.key === statusFilter) || statusCards[0]!;
  const activeStageOption = stageOptions.find((item) => item.key === stageFilter) || stageOptions[0]!;

  useEffect(() => {
    if (!openFilterMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (!filterBarRef.current?.contains(event.target as Node)) {
        setOpenFilterMenu(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openFilterMenu]);

  if (events.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/60 px-8 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 shadow-sm">
          <TbHistory size={28} />
        </div>
        <SectionTitle as="h4" className="text-base font-bold text-slate-700">
          ยังไม่พบไทม์ไลน์การดำเนินงาน
        </SectionTitle>
        <BodyText as="p" className="mx-auto mt-2 max-w-md text-sm text-slate-400">
          ระบบยังไม่พบเหตุการณ์ของรถคันนี้จากโมดูลที่เกี่ยวข้อง
        </BodyText>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="px-1 py-1">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-200/70">
              <TbHistory size={22} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-base font-bold text-slate-900">
                ไทม์ไลน์การดำเนินงานรายคัน
              </SectionTitle>
              <BodyText as="p" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Lifecycle Timeline
              </BodyText>
            </div>
          </div>

          <div ref={filterBarRef} className="relative flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenFilterMenu((current) => (current === 'status' ? null : 'status'))}
                className={filterButtonClass(statusFilter !== 'all' || openFilterMenu === 'status')}
              >
                <span className={statusFilter !== 'all' || openFilterMenu === 'status' ? 'text-white/80' : 'text-slate-400'}>
                  สถานะ
                </span>
                <span>{activeStatusOption.label}</span>
              </button>

              {openFilterMenu === 'status' && (
                <div className="absolute right-0 top-full z-20 mt-2 w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <BodyText as="p" className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    เลือกสถานะ
                  </BodyText>
                  <div className="mt-1 space-y-1">
                    {statusCards.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setStatusFilter(item.key);
                          setOpenFilterMenu(null);
                        }}
                        className={filterOptionClass(statusFilter === item.key)}
                      >
                        <span>{item.label}</span>
                        <span className={statusFilter === item.key ? 'text-white/80' : 'text-slate-400'}>{item.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenFilterMenu((current) => (current === 'stage' ? null : 'stage'))}
                className={filterButtonClass(stageFilter !== 'all' || openFilterMenu === 'stage')}
              >
                <span className={stageFilter !== 'all' || openFilterMenu === 'stage' ? 'text-white/80' : 'text-slate-400'}>
                  ช่วงงาน
                </span>
                <span>{activeStageOption.label}</span>
              </button>

              {openFilterMenu === 'stage' && (
                <div className="absolute right-0 top-full z-20 mt-2 w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <BodyText as="p" className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    เลือกช่วงงาน
                  </BodyText>
                  <div className="mt-1 space-y-1">
                    {stageOptions.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setStageFilter(item.key as 'all' | VehicleLifecycleStage);
                          setOpenFilterMenu(null);
                        }}
                        className={filterOptionClass(stageFilter === item.key)}
                      >
                        <span>{item.label}</span>
                        <span className={stageFilter === item.key ? 'text-white/80' : 'text-slate-400'}>{item.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <Button
                variant="secondary"
                onClick={() => {
                  setStageFilter('all');
                  setStatusFilter('all');
                  setOpenFilterMenu(null);
                }}
              >
                ล้างตัวกรอง
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 md:flex-row md:items-center md:justify-between">
          <div>
            <SectionTitle as="h4" className="text-sm font-bold text-slate-900">
              รายการเหตุการณ์
            </SectionTitle>
            <BodyText as="p" className="mt-1 text-xs text-slate-500">
              แสดง {timelineEvents.length} จาก {events.length} รายการ
            </BodyText>
          </div>
          <BodyText as="p" className="text-xs font-medium text-slate-400">
            ล่าสุด {summary.lastDate}
          </BodyText>
        </div>

        {timelineEvents.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <BodyText as="p" className="text-sm font-medium text-slate-600">
              ไม่พบรายการตามตัวกรองที่เลือก
            </BodyText>
            <BodyText as="p" className="mt-1 text-xs text-slate-400">
              ลองเปลี่ยนช่วงงานหรือสถานะเพื่อดูเหตุการณ์เพิ่มเติม
            </BodyText>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {timelineEvents.map((event, index) => {
              const canOpenDetail = Boolean(event.detailRef) || event.details.length > 0 || event.description;
              const isFirst = index === 0;
              const isLast = index === timelineEvents.length - 1;
              const statusBadge = getStatusBadgeClass(event.status);
              const stageBadge = getStageBadgeClass(event.stage);

              return (
                <div key={event.id} className="px-1 py-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <BodyText as="p" className="text-[11px] font-semibold text-slate-500">
                      {event.date ? formatDateCE(event.date) : '-'}
                    </BodyText>
                    {canOpenDetail && (
                      <Button
                        variant="primary"
                        onClick={() => setSelectedEvent(event)}
                      >
                        ดูรายละเอียด
                      </Button>
                    )}
                  </div>

                  <div className="grid gap-3 md:grid-cols-[56px_1fr] md:items-start">
                    <div className="relative flex items-start gap-3 md:block">
                      <div className="relative mx-auto hidden h-full min-h-[90px] w-10 md:block">
                        {!isFirst && <div className="absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 bg-slate-200" />}
                        {!isLast && <div className="absolute bottom-0 left-1/2 top-5 w-px -translate-x-1/2 bg-slate-200" />}
                        <div className="absolute left-1/2 top-5 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm">
                          {getEventIcon(event.kind)}
                        </div>
                      </div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm md:hidden">
                        {getEventIcon(event.kind)}
                      </div>
                    </div>

                    <div className="min-w-0 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <BodyText as="span" className={`${timelineBadgeBase} ${statusBadge.wrap}`}>
                          <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
                          {getStatusLabel(event.status)}
                        </BodyText>
                        <BodyText as="span" className={`${timelineBadgeBase} ${stageBadge.wrap}`}>
                          <span className={`h-2 w-2 rounded-full ${stageBadge.dot}`} />
                          {stageLabels[event.stage]}
                        </BodyText>
                        {event.documentNo && (
                          <button
                            type="button"
                            onClick={() => canOpenDetail && setSelectedEvent(event)}
                            className={`text-[11px] font-semibold ${
                              canOpenDetail ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {event.documentNo}
                          </button>
                        )}
                      </div>

                      <SectionTitle as="h4" className="mt-2 text-sm font-bold text-slate-900">
                        {event.title}
                      </SectionTitle>

                      {event.description && (
                        <BodyText as="p" className="mt-1 text-sm leading-5 text-slate-600">
                          {event.description}
                        </BodyText>
                      )}

                      {event.details.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                          {event.details.map((detail) => (
                            <BodyText
                              key={`${event.id}-${detail.label}`}
                              as="span"
                              className="text-xs text-slate-600"
                            >
                              <span className="font-semibold text-slate-400">{detail.label}:</span>{' '}
                              <span className="font-medium text-slate-700">{detail.value}</span>
                            </BodyText>
                          ))}
                          {event.actor && (
                            <BodyText as="span" className="text-xs text-slate-600">
                              <span className="font-semibold text-slate-400">ผู้ดำเนินการ:</span>{' '}
                              <span className="font-medium text-slate-700">{event.actor}</span>
                            </BodyText>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <LifecycleDetailModal
        event={selectedEvent}
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
};

export default LifecycleTimeline;

