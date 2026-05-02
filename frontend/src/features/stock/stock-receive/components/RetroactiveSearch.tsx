import { FaMagnifyingGlass, FaListUl, FaRegFileExcel } from 'react-icons/fa6';

interface RetroactiveSearchProps {
  searchType: 'receive_id' | 'chassis_no';
  setSearchType: (type: 'receive_id' | 'chassis_no') => void;
  searchValue: string;
  setSearchValue: (v: string) => void;
  onSearch: () => void;
  onLookup?: () => void;
  onImportExcel?: () => void;
  inputCls?: string;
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
    <section className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
      <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Left: Search Type Selection */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-gray-50 text-gray-400 rounded-xl border border-gray-100"><FaListUl size={18} /></div>
             <h3 className="text-lg font-bold text-gray-900 tracking-tight">ค้นหาเอกสารรับเข้า</h3>
          </div>
          <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-[1.25rem] w-fit">
            <button
              onClick={() => setSearchType('receive_id')}
              className={`px-6 py-2 rounded-xl text-[13px] font-bold transition-all ${
                searchType === 'receive_id'
                  ? 'bg-white text-orange-600 border border-orange-100 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              เลขที่รับเข้า
            </button>
            <button
              onClick={() => setSearchType('chassis_no')}
              className={`px-6 py-2 rounded-xl text-[13px] font-bold transition-all ${
                searchType === 'chassis_no'
                  ? 'bg-white text-orange-600 border border-orange-100 shadow-sm'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              หมายเลขตัวถัง
            </button>
          </div>
        </div>

        {/* Right: Search Input & Actions */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group/field">
            <input 
              type="text" 
              value={searchValue} 
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
              placeholder={searchType === 'receive_id' ? 'ระบุเลขที่รับเข้า...' : 'ระบุ VIN 17 หลัก...'} 
              className="bg-white border-2 border-gray-100 pl-6 pr-24 py-4 rounded-[1.5rem] text-[15px] font-bold text-gray-800 w-full sm:w-[400px] outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-mono placeholder:text-gray-300 shadow-sm group-hover/field:border-orange-200"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {onLookup && (
                <button 
                  onClick={onLookup}
                  className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center hover:bg-white hover:text-orange-500 transition-all  border border-gray-100 hover:border-orange-300 shadow-sm"
                  title="Lookup ข้อมูล"
                >
                  <FaListUl size={16} />
                </button>
              )}
              <button 
                onClick={onSearch}
                className="w-10 h-10 bg-orange-500 text-white rounded-xl flex items-center justify-center hover:bg-orange-600 transition-all  border border-orange-400 shadow-lg shadow-orange-200/50"
                title="ค้นหา"
              >
                <FaMagnifyingGlass size={16} />
              </button>
            </div>
          </div>
          
          {onImportExcel && (
            <button 
              onClick={onImportExcel}
              className="bg-white text-gray-500 px-6 py-4 rounded-[1.5rem] text-[14px] font-bold border-2 border-gray-100 hover:bg-gray-50 hover:border-orange-200 transition-all flex items-center gap-3  shadow-sm"
            >
              <FaRegFileExcel size={18} className="text-emerald-600" /> Import Excel
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default RetroactiveSearch;
