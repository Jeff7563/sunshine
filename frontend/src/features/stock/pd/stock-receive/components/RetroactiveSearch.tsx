import { FaMagnifyingGlass, FaListUl, FaRegFileExcel, FaDatabase } from 'react-icons/fa6';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface RetroactiveSearchProps {
  searchType: 'receive_id' | 'chassis_no';
  setSearchType: (type: 'receive_id' | 'chassis_no') => void;
  searchValue: string;
  setSearchValue: (v: string) => void;
  onSearch: () => void;
  onLookup?: () => void;
  onImportExcel?: () => void;
  onMockData?: () => void;
}

const RetroactiveSearch = ({
  searchType,
  setSearchType,
  searchValue,
  setSearchValue,
  onSearch,
  onLookup,
  onImportExcel,
  onMockData
}: RetroactiveSearchProps) => {
  return (
    <div className="flex flex-col gap-2">
      <SectionTitle as="h3" className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider px-1">ค้นหาเอกสารรับเข้า</SectionTitle>

      <div className="flex flex-col gap-4">
        {/* Toggle (Receive ID / Chassis) */}
        <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-200 w-full">
          <button
            onClick={() => setSearchType('receive_id')}
            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
              searchType === 'receive_id'
                ? 'bg-white text-primary-600 shadow-sm border border-gray-100'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            เลขที่รับเข้า
          </button>
          <button
            onClick={() => setSearchType('chassis_no')}
            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
              searchType === 'chassis_no'
                ? 'bg-white text-primary-600 shadow-sm border border-gray-100'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            เลขตัวถัง
          </button>
        </div>

        {/* Input */}
        <div className="relative w-full">
          <input
            type="text"
            placeholder={searchType === 'receive_id' ? 'ระบุเลขที่รับเข้า...' : 'ระบุหมายเลขตัวถัง...'}
            className="w-full pl-3 pr-[4.5rem] py-2 bg-white border border-gray-200 rounded-xl text-sm font-normal text-gray-800 placeholder:text-gray-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-sm"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {onLookup && (
              <button
                onClick={onLookup}
                className="w-7 h-7 text-gray-400 hover:text-primary-500 rounded-lg flex items-center justify-center transition-all hover:bg-primary-50"
                title="Lookup ข้อมูล"
              >
                <FaListUl size={12} />
              </button>
            )}
            <button
              onClick={onSearch}
              className="w-7 h-7 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-all shadow-sm active:scale-95 flex items-center justify-center"
              title="ค้นหา"
            >
              <FaMagnifyingGlass size={12} />
            </button>
          </div>
        </div>

        {/* Mock Button for testing */}
        {onMockData && (
          <button
            type="button"
            onClick={onMockData}
            className="w-full py-2 bg-white border border-dashed border-slate-300 rounded-xl text-[10px] font-bold text-slate-400 hover:text-primary-500 hover:border-primary-300 hover:bg-primary-50 transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm mt-1"
          >
            <FaDatabase size={14} className="text-primary-400" />
            <BodyText as="span">ข้อมูลจำลอง (Mock Data)</BodyText>
          </button>
        )}

        {onImportExcel && (
          <button
            onClick={onImportExcel}
            className="w-full py-2 bg-white text-gray-600 border border-gray-200 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-700 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <FaRegFileExcel size={14} className="text-primary-500" />
            <BodyText as="span">Import Excel</BodyText>
          </button>
        )}
      </div>
    </div>
  );
};

export default RetroactiveSearch;
