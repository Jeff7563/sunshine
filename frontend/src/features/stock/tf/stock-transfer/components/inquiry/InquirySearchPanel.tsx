import React from 'react';
import { FaListUl } from 'react-icons/fa6';
import { TbSearch } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

interface InquirySearchPanelProps {
  searchType: 'chassis' | 'model';
  setSearchType: (type: 'chassis' | 'model') => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  searchBranchId: number | '';
  setSearchBranchId: (value: number | '') => void;
  searchWarehouseId: number | '';
  setSearchWarehouseId: (value: number | '') => void;
  searchModelDesc: string;
  setSearchModelDesc: (value: string) => void;
  isSearching: boolean;
  onSearch: () => void;
  onOpenLookup: () => void;
  onResetResult: () => void;
}

const InquirySearchPanel: React.FC<InquirySearchPanelProps> = ({
  searchType,
  setSearchType,
  searchValue,
  setSearchValue,
  searchBranchId,
  setSearchBranchId,
  searchWarehouseId,
  setSearchWarehouseId,
  searchModelDesc,
  setSearchModelDesc,
  isSearching,
  onSearch,
  onOpenLookup,
  onResetResult
}) => {
  const handleSearchTypeChange = (type: 'chassis' | 'model') => {
    setSearchType(type);
    onResetResult();
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 p-1 rounded-lg flex items-center gap-1 border border-slate-100">
        {(['chassis', 'model'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleSearchTypeChange(type)}
            className={`flex-1 text-center py-1.5 rounded-md text-xs font-bold transition-all ${
              searchType === type 
                ? 'bg-white text-slate-800 shadow-sm border border-slate-200' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <BodyText as="span" className="font-semibold text-xs text-gray-800">
              {type === 'chassis' ? 'เลขตัวถัง/สัญญา' : 'ค้นหาตามรุ่น'}
            </BodyText>
          </button>
        ))}
      </div>

      {searchType === 'chassis' ? (
        <div className="relative">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="ระบุเลขตัวถัง หรือ เลขสัญญา..."
            className="w-full pl-3 pr-20 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-350 font-bold"
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button 
              type="button"
              onClick={onOpenLookup} 
              className="w-7 h-7 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg flex items-center justify-center hover:text-primary-500 transition-all cursor-pointer"
            >
              <FaListUl size={12} />
            </button>
            <button 
              type="button"
              onClick={onSearch} 
              disabled={isSearching} 
              className="w-7 h-7 bg-slate-950 text-white rounded-lg flex items-center justify-center hover:bg-slate-900 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSearching ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TbSearch size={14} />}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <div className="space-y-1">
            <BodyText className="text-xs font-semibold text-slate-500">สาขา</BodyText>
            <select
              value={searchBranchId}
              onChange={(e) => setSearchBranchId(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-primary-500 transition-all"
            >
              <option value="">ทั้งหมด</option>
            </select>
          </div>
          <div className="space-y-1">
            <BodyText className="text-xs font-semibold text-slate-500">คลังสินค้า</BodyText>
            <select
              value={searchWarehouseId}
              onChange={(e) => setSearchWarehouseId(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-primary-500 transition-all"
            >
              <option value="">ทั้งหมด</option>
            </select>
          </div>
          <div className="space-y-1">
            <BodyText className="text-xs font-semibold text-slate-500">รุ่นรถ</BodyText>
            <input
              type="text"
              value={searchModelDesc}
              onChange={(e) => setSearchModelDesc(e.target.value)}
              placeholder="เช่น WAVE 110i..."
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-primary-500 transition-all"
            />
          </div>
          <button
            type="button"
            onClick={onSearch}
            className="w-full py-2 bg-slate-950 text-white rounded-lg text-xs font-bold hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
          >
            <TbSearch size={14} /> ค้นหารถจากเงื่อนไข
          </button>
        </div>
      )}
    </div>
  );
};

export default InquirySearchPanel;
