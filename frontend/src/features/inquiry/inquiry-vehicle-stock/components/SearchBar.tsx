import { TbFolder } from 'react-icons/tb';
import { LookupModal } from '@/components';
import type { InquiryResultItem } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';
import { VEHICLE_LOOKUP_COLUMNS } from '@/regionAPI/st/pageHooks/inquiry/inquiry-vehicle-stock/constants';
import type { VehicleStockSearchType } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';
import { inquiryInputClass, inquiryLabelClass } from '../../components/inquiryFormStyles';

const SEARCH_TYPE_OPTIONS: { value: VehicleStockSearchType; label: string }[] = [
  { value: 'chassis', label: 'เลขตัวถัง' },
  { value: 'license', label: 'เลขทะเบียน' },
  { value: 'ref', label: 'เลขอ้างอิง' },
  { value: 'key', label: 'เลขกุญแจ' },
];

interface SearchBarProps {
  searchType: VehicleStockSearchType;
  setSearchType: (type: VehicleStockSearchType) => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  showLookupModal: boolean;
  setShowLookupModal: (show: boolean) => void;
  results: InquiryResultItem[];
  onVehicleSelect: (item: Record<string, unknown>) => void;
}

const SearchBar = ({
  searchType,
  setSearchType,
  searchValue,
  setSearchValue,
  showLookupModal,
  setShowLookupModal,
  results,
  onVehicleSelect,
}: SearchBarProps) => {
  const activeLabel = SEARCH_TYPE_OPTIONS.find((o) => o.value === searchType)?.label ?? 'ค่าที่ค้นหา';

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-4">
        {SEARCH_TYPE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setSearchType(option.value)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              searchType === option.value
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div>
        <label className={inquiryLabelClass}>{activeLabel}</label>
        <div className="flex w-full">
          <input
            type="text"
            placeholder={`ระบุ${activeLabel}...`}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className={`${inquiryInputClass} rounded-r-none border-r-0`}
          />
          <button
            type="button"
            onClick={() => setShowLookupModal(true)}
            title="เลือกจากรายการ"
            className="bg-slate-900 hover:bg-primary-500 px-4 flex items-center justify-center text-white rounded-r-xl transition-all border border-slate-900 shrink-0"
          >
            <TbFolder className="w-4 h-4" />
          </button>
        </div>
      </div>

      <LookupModal
        open={showLookupModal}
        title="ค้นหาข้อมูลรถ"
        columns={VEHICLE_LOOKUP_COLUMNS}
        data={results}
        onSelect={onVehicleSelect}
        onClose={() => setShowLookupModal(false)}
      />
    </>
  );
};

export default SearchBar;
