import React from 'react';
import { 
  TbBuildingWarehouse,
  TbEye,
  TbEyeOff,
  TbEngine,
  TbPalette,
  TbGauge,
  TbKey,
  TbCalendar,
  TbFileInvoice,
  TbCreditCard,
  TbMapPin,
  TbInfoCircle,
  TbListDetails,
  TbArrowsTransferDown,
  TbUserCircle
} from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface VehicleOverviewTabProps {
  vehicleInfo: any;
  transferHistory: any[];
  showCost: boolean;
  setShowCost: (value: boolean) => void;
}

const getStepperSteps = (status: string) => {
  const steps = [
    { key: 'receive', label: 'รับเข้าสต็อก', desc: 'รับเข้าระบบสำเร็จ' },
    { key: 'transfer_wh', label: 'โอนย้ายคลัง', desc: 'จัดเก็บในคลังสินค้า' },
    { key: 'transfer_br', label: 'โอนย้ายสาขา', desc: 'เคลื่อนย้ายระหว่างสาขา' },
    { key: 'sale', label: 'จำหน่าย / ส่งมอบ', desc: 'ทำสัญญา/ขายแล้ว' }
  ];

  let activeIndex = 0;
  if (status === 'พร้อมขาย') activeIndex = 1;
  else if (status === 'จองแล้ว') activeIndex = 2;
  else if (status === 'ขายแล้ว') activeIndex = 3;

  return { steps, activeIndex };
};

const VehicleOverviewTab: React.FC<VehicleOverviewTabProps> = ({
  vehicleInfo,
  transferHistory,
  showCost,
  setShowCost
}) => {
  const technicalSpecs = [
    { label: 'หมายเลขเครื่องยนต์', value: vehicleInfo.engine_no, icon: <TbEngine size={14} /> },
    { label: 'ขนาดกระบอกสูบ', value: vehicleInfo.engine_size ? `${vehicleInfo.engine_size} CC` : '-', icon: <TbGauge size={14} /> },
    { label: 'ปีผลิตสินค้า (Model Year)', value: vehicleInfo.manufacture_year || '-', icon: <TbCalendar size={14} /> },
    { label: 'เลขไมล์ปัจจุบัน', value: vehicleInfo.mileage !== undefined ? `${vehicleInfo.mileage.toLocaleString()} กม.` : '-', icon: <TbGauge size={14} /> },
    { label: 'เฉดสีรถสินค้า (Color)', value: vehicleInfo.color_name, icon: <TbPalette size={14} />, colSpan: 2 },
    { label: 'หมายเลขกุญแจรถ', value: vehicleInfo.key_no || '-', icon: <TbKey size={14} /> },
    { label: 'สภาพตัวรถ (Condition)', value: vehicleInfo.condition || '-', icon: <TbInfoCircle size={14} /> },
  ];

  const receivingDetails = [
    { label: 'วันที่รับเข้า', value: vehicleInfo.receive_date || '-' },
    { label: 'ผู้ทำรายการรับ', value: vehicleInfo.created_by || '-' },
    { label: 'เลขที่เอกสารรับเข้า', value: vehicleInfo.ref_no || '-' },
  ];

  const identifiers = [
    { label: 'หมายเลขตัวถัง', value: vehicleInfo.chassis_no, highlight: false },
    { label: 'เลขที่สัญญาขาย', value: vehicleInfo.contract_no || '-', highlight: true },
    { label: 'ป้ายทะเบียนรถ', value: vehicleInfo.license_plate || '-', highlight: false },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-6 border-b border-slate-100 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <div className="px-1">
          <div className="flex items-center gap-1.5 mb-2">
            <TbArrowsTransferDown size={14} className="text-gray-400" /> 
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">
              จำนวนครั้งที่โอนย้าย
            </BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-800 tracking-tight">
            {transferHistory.length}{' '}
            <BodyText as="span" className="text-xs font-normal text-gray-500">ครั้ง</BodyText>
          </BodyText>
        </div>

        <div className="px-1 md:pl-6 pt-4 md:pt-0">
          <div className="flex items-center gap-1.5 mb-2">
            <TbInfoCircle size={14} className="text-emerald-500" />
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">Stock Status</BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-850 tracking-tight flex items-center gap-2">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${
              vehicleInfo.stock_status === 'พร้อมขาย' ? 'bg-emerald-500 animate-pulse' :
              vehicleInfo.stock_status === 'จองแล้ว' ? 'bg-amber-500' : 'bg-indigo-500'
            }`} />
            {vehicleInfo.stock_status || vehicleInfo.status || '-'}
          </BodyText>
        </div>

        <div className="px-1 md:pl-6 pt-4 md:pt-0">
          <div className="flex items-center gap-1.5 mb-2">
            <TbArrowsTransferDown size={14} className="text-indigo-500" />
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">Transfer Status</BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-850 truncate">
            {vehicleInfo.transfer_status || 'พร้อมโอน'}
          </BodyText>
        </div>

        <div className="px-1 md:pl-6 pt-4 md:pt-0">
          <div className="flex items-center gap-1.5 mb-2">
            <TbCreditCard size={14} className="text-blue-500" />
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">Sales Status</BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-850 truncate">
            {vehicleInfo.sales_status || '-'}
          </BodyText>
        </div>
      </div>

      {/* Location Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-6 border-b border-slate-100 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <div className="px-1">
          <div className="flex items-center gap-1.5 mb-2">
            <TbBuildingWarehouse size={14} className="text-indigo-500" />
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">คลังสินค้าปัจจุบัน</BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-850 truncate" title={vehicleInfo.warehouse_name}>
            {vehicleInfo.warehouse_name || '-'}
          </BodyText>
        </div>

        <div className="px-1 md:pl-6 pt-4 md:pt-0">
          <div className="flex items-center gap-1.5 mb-2">
            <TbUserCircle size={14} className="text-blue-500" />
            <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">สาขาปัจจุบัน</BodyText>
          </div>
          <BodyText className="text-base font-bold text-gray-850 truncate" title={vehicleInfo.branch_name}>
            {vehicleInfo.branch_name || '-'}
          </BodyText>
        </div>
      </div>

      {/* Stepper Status */}
      <div className="space-y-4">
        <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2">
          <TbMapPin size={16} className="text-gray-800" />
          <span>สถานะเส้นทางและการดำเนินงานรถ</span>
        </SectionTitle>
        
        <div className="relative flex justify-between items-start w-full px-6 py-2">
          {(() => {
            const { steps, activeIndex } = getStepperSteps(vehicleInfo.stock_status || vehicleInfo.status);
            return (
              <>
                <div className="absolute left-[72px] right-[72px] top-[24px] h-0.5 bg-slate-100 z-0">
                  <div 
                    className="h-full bg-slate-950 transition-all duration-500" 
                    style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                  />
                </div>
                
                {steps.map((step, idx) => {
                  const isCompleted = idx <= activeIndex;
                  const isActive = idx === activeIndex;
                  return (
                    <div key={step.key} className="flex flex-col items-center relative z-10 w-24">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all duration-300 ${
                        isCompleted 
                          ? 'bg-slate-950 border-slate-950 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-400'
                      } ${isActive ? 'ring-4 ring-slate-100' : ''}`}>
                        {idx + 1}
                      </div>
                      <BodyText className={`text-xs font-medium mt-2.5 text-center leading-tight ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                        {step.label}
                      </BodyText>
                      <BodyText className="text-xs text-gray-500 font-normal text-center mt-1">
                        {step.desc}
                      </BodyText>
                    </div>
                  );
                })}
              </>
            );
          })()}
        </div>
      </div>

      {/* Main Specifications Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 border-t border-slate-100 items-start">
        {/* Specifications List (Left Column) */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
              <TbListDetails size={16} className="text-gray-800" />
              <span>ข้อมูลจำเพาะทางเทคนิค (Technical Specs)</span>
            </SectionTitle>
            
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {technicalSpecs.map((item, idx) => (
                <div key={idx} className={`space-y-1 ${item.colSpan ? 'col-span-2' : ''}`}>
                  <BodyText className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                    <span className="text-gray-400">{item.icon}</span>
                    {item.label}
                  </BodyText>
                  <BodyText className="text-sm font-semibold text-gray-800 border-b border-slate-100 pb-1.5 mt-0.5">
                    {item.value}
                  </BodyText>
                </div>
              ))}
            </div>
          </div>

          {/* Receiving details */}
          <div className="pt-4 border-t border-slate-100">
            <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
              <TbFileInvoice size={16} className="text-gray-800" />
              <span>ข้อมูลการรับรถเข้าคลัง</span>
            </SectionTitle>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              {receivingDetails.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <BodyText className="text-xs font-medium text-gray-500 uppercase tracking-wide block">{item.label}</BodyText>
                  <BodyText className="text-sm font-semibold text-gray-800 border-b border-slate-100 pb-1.5 mt-0.5 block">{item.value}</BodyText>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Costing & Prices (Right Column) */}
        <div className="space-y-6 lg:border-l lg:border-slate-100 lg:pl-8">
          {/* Vehicle Brand/Model Header */}
          <div className="flex flex-col items-center text-center pb-5 border-b border-slate-100">
            <div className="w-14 h-14 bg-slate-950 text-white rounded-2xl flex items-center justify-center mb-3 shadow-md shadow-slate-200">
              <TbBuildingWarehouse size={28} />
            </div>
            <BodyText className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
              {vehicleInfo.brand_name}
            </BodyText>
            <SectionTitle as="h3" className="text-lg font-bold text-gray-800 tracking-tight">
              {vehicleInfo.model_name}
            </SectionTitle>
            {vehicleInfo.sub_model && (
              <BodyText className="text-xs text-gray-500 font-medium mt-0.5">
                รุ่นย่อย: {vehicleInfo.sub_model}
              </BodyText>
            )}
          </div>

          {/* Important Identifiers */}
          <div className="space-y-4">
            <SectionTitle as="h4" className="text-xs font-bold uppercase tracking-wider text-gray-550 flex items-center gap-1.5">
              <TbInfoCircle size={14} className="text-gray-400" /> ข้อมูลสำคัญระบุรถ
            </SectionTitle>
            <div className="space-y-3.5">
              {identifiers.map((row, idx) => (
                <div key={idx} className="space-y-1.5">
                  <BodyText className="text-xs font-medium text-gray-500">{row.label}</BodyText>
                  <BodyText className={`text-sm font-semibold px-3.5 py-2.5 rounded-xl border ${
                    row.highlight 
                      ? 'text-primary-600 bg-primary-50/55 border-primary-100' 
                      : 'text-gray-800 bg-slate-50 border-slate-200'
                  }`}>{row.value}</BodyText>
                </div>
              ))}
            </div>
          </div>

          {/* Finance & Prices (Togglable) */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex justify-between items-center">
              <SectionTitle as="h4" className="text-xs font-bold uppercase tracking-wider text-gray-550 flex items-center gap-1.5">
                <TbCreditCard size={14} className="text-gray-400" /> ข้อมูลต้นทุนและราคาขาย
              </SectionTitle>
              <button 
                type="button"
                onClick={() => setShowCost(!showCost)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200 shadow-sm cursor-pointer"
                title={showCost ? "ซ่อนต้นทุน" : "แสดงต้นทุน"}
              >
                {showCost ? <TbEyeOff size={16} /> : <TbEye size={16} />}
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <BodyText className="text-gray-550 font-medium">ราคาขายแนะนำ (รวม VAT)</BodyText>
                <BodyText className="text-gray-900 font-bold text-sm">
                  {vehicleInfo.sale_price_vat ? `${vehicleInfo.sale_price_vat.toLocaleString('th-TH')} บาท` : '-'}
                </BodyText>
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <BodyText className="text-gray-550 font-medium">ราคาต้นทุน (ไม่รวม VAT)</BodyText>
                <BodyText className="text-gray-800 font-medium tabular-nums">
                  {showCost 
                    ? vehicleInfo.cost_price ? `${vehicleInfo.cost_price.toLocaleString('th-TH')} บาท` : '-' 
                    : '•••••• บาท'}
                </BodyText>
              </div>

              <div className="flex justify-between items-center text-xs">
                <BodyText className="text-gray-550 font-medium">ภาษีมูลค่าเพิ่ม (VAT 7%)</BodyText>
                <BodyText className="text-gray-800 font-medium tabular-nums">
                  {showCost 
                    ? vehicleInfo.vat_amount ? `${vehicleInfo.vat_amount.toLocaleString('th-TH')} บาท` : '-' 
                    : '•••••• บาท'}
                </BodyText>
              </div>

              <div className="flex justify-between items-center text-xs pt-2 border-t border-dashed border-slate-100">
                <BodyText className="text-gray-900 font-semibold">ต้นทุนรวม (สุทธิ)</BodyText>
                <BodyText className="text-gray-900 font-bold text-sm tabular-nums">
                  {showCost 
                    ? vehicleInfo.total_cost ? `${vehicleInfo.total_cost.toLocaleString('th-TH')} บาท` : '-' 
                    : '•••••• บาท'}
                </BodyText>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleOverviewTab;
