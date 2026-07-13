import React from 'react';
import { 
  TbBuildingWarehouse,
  TbEye,
  TbEyeOff,
  TbCreditCard,
  TbMapPin,
  TbInfoCircle,
  TbListDetails,
  TbArrowsTransferDown,
  TbHistory
} from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import type {
  VehicleLifecycleMetrics,
  VehicleLifecycleSnapshot,
  VehicleLifecycleStep,
} from '@/regionAPI/st/st_vehicle_lifecycle/types';

interface VehicleOverviewTabProps {
  vehicleInfo: VehicleLifecycleSnapshot;
  steps: VehicleLifecycleStep[];
  metrics: VehicleLifecycleMetrics;
  showCost: boolean;
  setShowCost: (value: boolean) => void;
}

const VehicleOverviewTab: React.FC<VehicleOverviewTabProps> = ({
  vehicleInfo,
  steps,
  metrics,
  showCost,
  setShowCost
}) => {
  const progressIndex = (() => {
    const currentIndex = steps.findIndex((step) => step.status === 'current' || step.status === 'rejected');
    if (currentIndex >= 0) return currentIndex;
    const completedSteps = [...steps]
      .map((step, index) => ({ step, index }))
      .filter(({ step }) => step.status === 'completed');
    const lastCompletedIndex = completedSteps.length > 0
      ? completedSteps[completedSteps.length - 1]?.index
      : undefined;
    return lastCompletedIndex ?? 0;
  })();

  const compactInfoSections = [
    {
      title: 'ข้อมูลหลัก',
      icon: <TbInfoCircle size={14} className="text-slate-500" />,
      rows: [
        { label: 'หมายเลขตัวถัง', value: vehicleInfo.chassis_no || '-' },
        { label: 'เลขที่สัญญา', value: vehicleInfo.contract_no || '-' },
        { label: 'ป้ายทะเบียน', value: vehicleInfo.license_plate || '-' },
        { label: 'เอกสารรับเข้า', value: vehicleInfo.receive_id || vehicleInfo.ref_no || '-' },
      ],
    },
    {
      title: 'ข้อมูลเทคนิค',
      icon: <TbListDetails size={14} className="text-slate-500" />,
      rows: [
        { label: 'เครื่องยนต์', value: vehicleInfo.engine_no || '-' },
        { label: 'CC', value: vehicleInfo.engine_size ? `${vehicleInfo.engine_size} CC` : '-' },
        { label: 'ปีผลิต', value: vehicleInfo.manufacture_year || '-' },
        { label: 'เลขไมล์', value: vehicleInfo.mileage !== undefined ? `${vehicleInfo.mileage.toLocaleString()} กม.` : '-' },
        { label: 'สีรถ', value: vehicleInfo.color_name || '-' },
        { label: 'เลขกุญแจ', value: vehicleInfo.key_no || '-' },
      ],
    },
    {
      title: 'สถานะล่าสุด',
      icon: <TbMapPin size={14} className="text-slate-500" />,
      rows: [
        { label: 'Stock Status', value: vehicleInfo.stock_status || '-' },
        { label: 'สถานะการโอน', value: vehicleInfo.transfer_status_label || '-' },
        { label: 'สถานะการอนุมัติ', value: vehicleInfo.approval_status_label || '-' },
        { label: 'กิจกรรมล่าสุด', value: vehicleInfo.lifecycle_status_label || '-' },
      ],
    },
    {
      title: 'ตำแหน่งปัจจุบัน',
      icon: <TbBuildingWarehouse size={14} className="text-slate-500" />,
      rows: [
        { label: 'สาขา', value: vehicleInfo.branch_name || '-' },
        { label: 'คลัง', value: vehicleInfo.warehouse_name || '-' },
        { label: 'วันที่รับเข้า', value: vehicleInfo.receive_date ? formatDateCE(vehicleInfo.receive_date) : '-' },
        { label: 'เคลื่อนไหวล่าสุด', value: vehicleInfo.last_activity_date ? formatDateCE(vehicleInfo.last_activity_date) : '-' },
      ],
    },
  ];

  const lifecycleStats = [
    {
      label: 'เหตุการณ์ทั้งหมด',
      value: `${metrics.eventCount}`,
      suffix: 'รายการ',
      icon: <TbHistory size={14} className="text-indigo-500" />,
    },
    {
      label: 'โอนสำเร็จ',
      value: `${metrics.completedTransferCount}`,
      suffix: 'ครั้ง',
      icon: <TbArrowsTransferDown size={14} className="text-emerald-500" />,
    },
    {
      label: 'รอดำเนินการ',
      value: `${metrics.pendingTransferCount}`,
      suffix: 'รายการ',
      icon: <TbInfoCircle size={14} className="text-amber-500" />,
    },
    {
      label: 'ปฏิเสธ/ยกเลิก',
      value: `${metrics.rejectionCount}`,
      suffix: 'รายการ',
      icon: <TbCreditCard size={14} className="text-rose-500" />,
    },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
        <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <BodyText className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                  {vehicleInfo.brand_name}
                </BodyText>
                <SectionTitle as="h2" className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  {vehicleInfo.model_name}
                </SectionTitle>
                <BodyText className="mt-1 text-sm text-slate-500">
                  {vehicleInfo.sub_model || '-'}
                </BodyText>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                  vehicleInfo.stock_status === 'พร้อมขาย'
                    ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                    : vehicleInfo.stock_status === 'จองแล้ว'
                      ? 'border-amber-100 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-slate-100 text-slate-700'
                }`}>
                  <span className={`inline-block h-2 w-2 rounded-full ${
                    vehicleInfo.stock_status === 'พร้อมขาย'
                      ? 'bg-emerald-500'
                      : vehicleInfo.stock_status === 'จองแล้ว'
                        ? 'bg-amber-500'
                        : 'bg-slate-500'
                  }`} />
                  {vehicleInfo.stock_status || '-'}
                </span>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {vehicleInfo.approval_status_label || '-'}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
                <BodyText className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  ตัวถัง
                </BodyText>
                <BodyText className="mt-1 break-all font-semibold text-slate-900">
                  {vehicleInfo.chassis_no}
                </BodyText>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
                <BodyText className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  เอกสารล่าสุด
                </BodyText>
                <BodyText className="mt-1 font-semibold text-slate-900">
                  {vehicleInfo.transfer_no || vehicleInfo.receive_id || vehicleInfo.ref_no || '-'}
                </BodyText>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
                <BodyText className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  สาขาปัจจุบัน
                </BodyText>
                <BodyText className="mt-1 font-semibold text-slate-900">
                  {vehicleInfo.branch_name || '-'}
                </BodyText>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
                <BodyText className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  คลังปัจจุบัน
                </BodyText>
                <BodyText className="mt-1 font-semibold text-slate-900">
                  {vehicleInfo.warehouse_name || '-'}
                </BodyText>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {lifecycleStats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
                <div className="mb-1.5 flex items-center gap-1.5">
                  {stat.icon}
                  <BodyText className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </BodyText>
                </div>
                <BodyText className="text-lg font-bold tracking-tight text-slate-900">
                  {stat.value}
                  <BodyText as="span" className="ml-1 text-[11px] font-medium text-slate-400">
                    {stat.suffix}
                  </BodyText>
                </BodyText>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <TbMapPin size={15} className="text-slate-500" />
          <SectionTitle as="h3" className="text-sm font-bold uppercase tracking-wide text-slate-800">
            สถานะเส้นทางและการดำเนินงาน
          </SectionTitle>
        </div>

        <div className="relative flex w-full items-start justify-between gap-2 px-1 py-1 md:px-3">
          <div className="absolute left-[28px] right-[28px] top-[15px] h-0.5 bg-slate-100 md:left-[56px] md:right-[56px]">
            <div
              className="h-full bg-slate-950 transition-all duration-500"
              style={{ width: steps.length > 1 ? `${(progressIndex / (steps.length - 1)) * 100}%` : '0%' }}
            />
          </div>

          {steps.map((step, idx) => {
            const isCompleted = step.status === 'completed';
            const isActive = step.status === 'current';
            const isRejected = step.status === 'rejected';

            return (
              <div key={step.key} className="relative z-10 flex max-w-[132px] flex-1 flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-all duration-300 ${
                    isRejected
                      ? 'border-rose-600 bg-rose-600 text-white ring-2 ring-rose-50'
                      : isCompleted || isActive
                        ? 'border-slate-950 bg-slate-950 text-white shadow-md'
                        : 'border-slate-200 bg-white text-slate-400'
                  } ${isActive ? 'ring-2 ring-slate-100' : ''}`}
                >
                  {idx + 1}
                </div>
                <BodyText
                  className={`mt-2 text-center text-[11px] font-medium leading-tight ${
                    isCompleted || isActive || isRejected ? 'text-gray-800' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </BodyText>
                <BodyText className="mt-0.5 text-center text-[10px] font-normal leading-tight text-gray-500">
                  {step.description}
                </BodyText>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-4 md:grid-cols-2">
          {compactInfoSections.map((section) => (
            <div key={section.title} className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                {section.icon}
                <SectionTitle as="h3" className="text-sm font-bold text-slate-800">
                  {section.title}
                </SectionTitle>
              </div>
              <div className="space-y-2.5">
                {section.rows.map((row) => (
                  <div key={`${section.title}-${row.label}`} className="flex items-start justify-between gap-3 border-b border-dashed border-slate-100 pb-2 last:border-b-0 last:pb-0">
                    <BodyText className="text-[11px] font-medium text-slate-500">
                      {row.label}
                    </BodyText>
                    <BodyText className="max-w-[65%] text-right text-sm font-semibold text-slate-900">
                      {row.value}
                    </BodyText>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <TbCreditCard size={14} className="text-slate-500" />
              <SectionTitle as="h3" className="text-sm font-bold text-slate-800">
                ต้นทุนและราคาขาย
              </SectionTitle>
            </div>
            <button
              type="button"
              onClick={() => setShowCost(!showCost)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
              title={showCost ? 'ซ่อนต้นทุน' : 'แสดงต้นทุน'}
            >
              {showCost ? <TbEyeOff size={15} /> : <TbEye size={15} />}
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              { label: 'ราคาขายแนะนำ (รวม VAT)', value: vehicleInfo.sale_price_vat ? `${vehicleInfo.sale_price_vat.toLocaleString('th-TH')} บาท` : '-' },
              { label: 'ราคาต้นทุน (ไม่รวม VAT)', value: showCost ? (vehicleInfo.cost_price ? `${vehicleInfo.cost_price.toLocaleString('th-TH')} บาท` : '-') : '•••••• บาท' },
              { label: 'ภาษีมูลค่าเพิ่ม (VAT 7%)', value: showCost ? (vehicleInfo.vat_amount ? `${vehicleInfo.vat_amount.toLocaleString('th-TH')} บาท` : '-') : '•••••• บาท' },
              { label: 'ต้นทุนรวม (สุทธิ)', value: showCost ? (vehicleInfo.total_cost ? `${vehicleInfo.total_cost.toLocaleString('th-TH')} บาท` : '-') : '•••••• บาท' },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-3 border-b border-dashed border-slate-100 pb-2 last:border-b-0 last:pb-0">
                <BodyText className="text-[11px] font-medium text-slate-500">
                  {row.label}
                </BodyText>
                <BodyText className="text-right text-sm font-semibold text-slate-900">
                  {row.value}
                </BodyText>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleOverviewTab;

