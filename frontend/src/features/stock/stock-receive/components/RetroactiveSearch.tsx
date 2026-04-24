import { FaMagnifyingGlass, FaListUl, FaRegFileExcel } from 'react-icons/fa6';
import { TbMotorbike } from 'react-icons/tb';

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
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
      <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Title & Subtitle */}
        <div className="flex flex-col gap-1">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-accent-500 w-4 h-4" />
            ค้นหาเอกสารรับเข้า
          </h3>
          <p className="text-xs text-gray-400">ค้นหาข้อมูลตามหมายเลขตัวถัง หรือ เลขที่ใบรับเข้า</p>
        </div>

        {/* Right: Search Tools */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setSearchType('receive_id')}
              className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
                searchType === 'receive_id'
                  ? 'bg-white text-accent-600 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              เลขที่รับเข้า
            </button>
            <button
              onClick={() => setSearchType('chassis_no')}
              className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
                searchType === 'chassis_no'
                  ? 'bg-white text-accent-600 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              หมายเลขตัวถัง
            </button>
          </div>

          <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-xl border border-gray-200">
            <div className="relative group">
              <input 
                type="text" 
                value={searchValue} 
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                placeholder={searchType === 'receive_id' ? 'คีย์เลขที่รับเข้า...' : 'คีย์ VIN 17 หลัก...'} 
                className="bg-white border border-gray-200 pl-3 pr-16 py-1.5 rounded-lg text-sm w-64 outline-none focus:ring-2 focus:ring-accent-100 focus:border-accent-400 transition-all font-mono"
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {onLookup && (
                  <button 
                    onClick={onLookup}
                    className="w-7 h-7 bg-blue-50 text-blue-500 rounded-md flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all shadow-sm"
                    title="Lookup ข้อมูล"
                  >
                    <FaListUl className="w-3.5 h-3.5" />
                  </button>
                )}
                <button 
                  onClick={onSearch}
                  className="w-7 h-7 bg-accent-50 text-accent-500 rounded-md flex items-center justify-center hover:bg-accent-500 hover:text-white transition-all shadow-sm"
                  title="ค้นหา"
                >
                  <FaMagnifyingGlass className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
          
          {onImportExcel && (
            <>
              <div className="h-8 w-px bg-gray-200 hidden md:block mx-1"></div>
              <button 
                onClick={onImportExcel}
                className="bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-bold border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2"
              >
                <FaRegFileExcel className="w-4 h-4" /> Import Excel
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default RetroactiveSearch;
