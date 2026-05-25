import { FaMagnifyingGlass, FaListUl, FaRegFileExcel } from 'react-icons/fa6';

interface RetroactiveSearchProps {
  searchType: 'receive_id' | 'chassis_no';
  setSearchType: (type: 'receive_id' | 'chassis_no') => void;
  searchValue: string;
  setSearchValue: (v: string) => void;
  onSearch: () => void;
  onLookup?: () => void;
  onImportExcel?: () => void;

}

const RetroactiveSearch = ({
  searchType,
  setSearchType,
  searchValue,
  setSearchValue,
  onSearch,
  onLookup,
  onImportExcel
}: RetroactiveSearchProps) => {
  return (
    <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2 border-b border-gray-100 mb-6">
      {/* Title */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
          <FaListUl size={18} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800 tracking-tight">ค้นหาเอกสารรับเข้า</h3>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-center gap-3 flex-1 lg:justify-end">
        <div className="flex bg-white p-1 rounded-xl border border-gray-200 w-full sm:w-fit shadow-sm shrink-0">
          <button
            onClick={() => setSearchType('receive_id')}
            className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              searchType === 'receive_id'
                ? 'bg-orange-50 text-orange-600 border border-orange-100'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            เลขที่รับเข้า
          </button>
          <button
            onClick={() => setSearchType('chassis_no')}
            className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${
              searchType === 'chassis_no'
                ? 'bg-orange-50 text-orange-600 border border-orange-100'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            หมายเลขตัวถัง
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:max-w-xs group">
            <input
              type="text"
              placeholder={searchType === 'receive_id' ? 'ระบุเลขที่รับเข้า...' : 'ระบุหมายเลขตัวถัง...'}
              className="w-full pl-4 pr-12 py-2.5 bg-white border border-gray-200 rounded-xl text-base font-bold text-gray-800 placeholder:text-gray-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {onLookup && (
                <button
                  onClick={onLookup}
                  className="w-8 h-8 text-gray-400 hover:text-orange-500 rounded-lg flex items-center justify-center transition-all hover:bg-orange-50"
                  title="Lookup ข้อมูล"
                >
                  <FaListUl size={14} />
                </button>
              )}
              <button
                onClick={onSearch}
                className="w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-all shadow-sm active:scale-95 flex items-center justify-center"
                title="ค้นหา"
              >
                <FaMagnifyingGlass size={14} />
              </button>
            </div>
          </div>

          {onImportExcel && (
            <button
              onClick={onImportExcel}
              className="px-4 py-2 bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-emerald-200 hover:text-emerald-700 text-sm font-bold rounded-xl flex items-center gap-2 transition-all shadow-sm h-[42px]"
              title="Import Excel"
            >
              <FaRegFileExcel size={16} className="text-emerald-500" />
              <span className="hidden sm:inline">Import</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default RetroactiveSearch;
