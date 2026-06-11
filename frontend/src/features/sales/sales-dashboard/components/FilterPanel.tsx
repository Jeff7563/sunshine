import DatePicker from '@/components/forms/DatePicker';
import type { SalesDashboardFilters, SalesSource, VehicleCondition, VehicleType, SalesStatus } from '../types';

interface FilterPanelProps {
  filters: SalesDashboardFilters;
  onChange: (changes: Partial<SalesDashboardFilters>) => void;
  onReset: () => void;
  isOpen: boolean;
  hideSource?: boolean;
  hideOpenForSale?: boolean;
  customDocumentOptions?: string[];
  customStatusOptions?: { value: string; label: string }[];
}

const branchOptions = ['all', 'สาขากรุงเทพ', 'สาขาราชบุรี', 'สาขาชลบุรี', 'สาขานครปฐม', 'สาขาสุราษฎร์ธานี'];
const defaultDocumentOptions = ['all', 'ขายสด', 'จอง', 'ขายไฟแนนซ์'];
const vehicleTypeOptions: (VehicleType | 'all')[] = ['all', 'new', 'used'];
const vehicleConditionOptions: (VehicleCondition | 'all')[] = ['all', 'new', 'old'];
const sourceOptions: (SalesSource | 'all')[] = ['all', 'direct-sale', 'booking', 'reservation', 'loan-application', 'other'];
const defaultStatusOptions = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'active', label: 'ใช้งาน' },
  { value: 'cancelled', label: 'ยกเลิก' },
  { value: 'pending', label: 'รอดำเนินการ' },
];
const openForSaleOptions: SalesDashboardFilters['openForSale'][] = ['all', 'opened', 'not-opened'];

const labelForType: Record<VehicleType | 'all', string> = {
  all: 'ทั้งหมด',
  new: 'รถใหม่',
  used: 'รถมือสอง',
};

const labelForCondition: Record<VehicleCondition | 'all', string> = {
  all: 'ทั้งหมด',
  new: 'สภาพใหม่',
  old: 'สภาพเก่า',
};

const labelForSource: Record<SalesSource | 'all', string> = {
  all: 'ทั้งหมด',
  'direct-sale': 'ขายสด',
  booking: 'จอง',
  reservation: 'บันทึกการจอง',
  'loan-application': 'สินเชื่อ',
  other: 'อื่น ๆ',
};

const labelForOpenSale: Record<SalesDashboardFilters['openForSale'], string> = {
  all: 'ทั้งหมด',
  opened: 'เปิดขายแล้ว',
  'not-opened': 'ยังไม่เปิดขาย',
};

export const FilterPanel = ({ 
  filters, 
  onChange, 
  onReset, 
  isOpen,
  hideSource = false,
  hideOpenForSale = false,
  customDocumentOptions,
  customStatusOptions
}: FilterPanelProps) => {

  const documentOptions = customDocumentOptions || defaultDocumentOptions;
  const statusOptions = customStatusOptions || defaultStatusOptions;

  return (
    <div className={`relative self-start overflow-visible rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 ${isOpen ? 'flex flex-col xl:w-[320px] w-full' : 'w-0'}`}>
      <div className={`flex items-start gap-3 border-b border-gray-200 transition-all duration-300 ${isOpen ? 'justify-between px-4 py-4' : 'h-0'}`}>
        <div className={`flex-1 ${isOpen ? 'block' : 'hidden'}`}>
          <p className="text-sm font-semibold text-gray-900">ตัวกรองรายการ</p>
          <p className="text-xs text-gray-500">ค้นหาและกรองเคสตามเงื่อนไขการขาย</p>
        </div>
        {isOpen && (
          <button
            type="button"
            onClick={onReset}
            className="flex-shrink-0 text-xs font-medium text-orange-600 hover:text-orange-700 whitespace-nowrap"
          >
            ล้างตัวกรอง
          </button>
        )}
      </div>

      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[2000px] opacity-100 pointer-events-auto' : 'max-h-0 opacity-0 pointer-events-none'}`}>
        <div className="grid gap-4 grid-cols-1 p-4">
      <div>
        <label htmlFor="sales-dashboard-search-term" className="text-xs font-semibold uppercase tracking-wide text-gray-500">ค้นหา</label>
        <input
          id="sales-dashboard-search-term"
          type="search"
          value={filters.searchTerm}
          onChange={(event) => onChange({ searchTerm: event.target.value })}
          placeholder="เลขสัญญา, เลขใบ, ชื่อลูกค้า"
          className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">วันที่เอกสาร</p>
        <div className="grid grid-cols-1 gap-3 mt-2">
          <DatePicker
            label="จากวันที่"
            value={filters.dateFrom}
            onChange={(value) => onChange({ dateFrom: value })}
            placeholder="เลือกวันที่เริ่ม"
          />
          <DatePicker
            label="ถึงวันที่"
            value={filters.dateTo}
            onChange={(value) => onChange({ dateTo: value })}
            placeholder="เลือกวันที่สิ้นสุด"
          />
        </div>
      </div>
      <div>
        <label htmlFor="sales-dashboard-branch" className="text-xs font-semibold uppercase tracking-wide text-gray-500">สาขา</label>
        <select
          id="sales-dashboard-branch"
          value={filters.branch}
          onChange={(event) => onChange({ branch: event.target.value })}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        >
          {branchOptions.map((option) => (
            <option key={option} value={option}>{option === 'all' ? 'ทั้งหมด' : option}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sales-dashboard-document-type" className="text-xs font-semibold uppercase tracking-wide text-gray-500">ประเภทเอกสาร</label>
        <select
          id="sales-dashboard-document-type"
          value={filters.documentType}
          onChange={(event) => onChange({ documentType: event.target.value })}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        >
          {documentOptions.map((option) => (
            <option key={option} value={option}>{option === 'all' ? 'ทั้งหมด' : option}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sales-dashboard-vehicle-type" className="text-xs font-semibold uppercase tracking-wide text-gray-500">รถ</label>
        <select
          id="sales-dashboard-vehicle-type"
          value={filters.vehicleType}
          onChange={(event) => onChange({ vehicleType: event.target.value as VehicleType | 'all' })}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        >
          {vehicleTypeOptions.map((option) => (
            <option key={option} value={option}>{labelForType[option]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sales-dashboard-vehicle-condition" className="text-xs font-semibold uppercase tracking-wide text-gray-500">สภาพรถ</label>
        <select
          id="sales-dashboard-vehicle-condition"
          value={filters.vehicleCondition}
          onChange={(event) => onChange({ vehicleCondition: event.target.value as VehicleCondition | 'all' })}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        >
          {vehicleConditionOptions.map((option) => (
            <option key={option} value={option}>{labelForCondition[option]}</option>
          ))}
        </select>
      </div>
      
      {!hideSource && (
        <div>
          <label htmlFor="sales-dashboard-source" className="text-xs font-semibold uppercase tracking-wide text-gray-500">แหล่งที่มา</label>
          <select
            id="sales-dashboard-source"
            value={filters.source}
            onChange={(event) => onChange({ source: event.target.value as SalesSource | 'all' })}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
          >
            {sourceOptions.map((option) => (
              <option key={option} value={option}>{labelForSource[option]}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="sales-dashboard-status" className="text-xs font-semibold uppercase tracking-wide text-gray-500">สถานะ</label>
        <select
          id="sales-dashboard-status"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as SalesStatus | 'all' })}
          className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
      
      {!hideOpenForSale && (
        <div>
          <label htmlFor="sales-dashboard-open-for-sale" className="text-xs font-semibold uppercase tracking-wide text-gray-500">เปิดขาย</label>
          <select
            id="sales-dashboard-open-for-sale"
            value={filters.openForSale}
            onChange={(event) => onChange({ openForSale: event.target.value as SalesDashboardFilters['openForSale'] })}
            className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
          >
            {openForSaleOptions.map((option) => (
              <option key={option} value={option}>{labelForOpenSale[option]}</option>
            ))}
          </select>
        </div>
      )}

    </div>
  </div>
</div>
  );
};
