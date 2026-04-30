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
    <section className="bg-white rounded-[32px] border border-slate-100 overflow-hidden">
      <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Left: Search Type Selection */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><FaListUl size={18} /></div>
             <h3 className="text-[17px] font-bold text-slate-900 tracking-tight">ค้นหาเอกสารรับเข้า</h3>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-[18px] w-fit">
            <button
              onClick={() => setSearchType('receive_id')}
              className={`px-6 py-2 rounded-2xl text-[13px] font-bold transition-all ${
                searchType === 'receive_id'
                  ? 'bg-white text-indigo-600 border border-slate-200'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              เลขที่รับเข้า
            </button>
            <button
              onClick={() => setSearchType('chassis_no')}
              className={`px-6 py-2 rounded-2xl text-[13px] font-bold transition-all ${
                searchType === 'chassis_no'
                  ? 'bg-white text-indigo-600 border border-slate-200'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              หมายเลขตัวถัง
            </button>
          </div>
        </div>

        {/* Right: Search Input & Actions */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <input 
              type="text" 
              value={searchValue} 
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearch()}
              placeholder={searchType === 'receive_id' ? 'ระบุเลขที่รับเข้า...' : 'ระบุ VIN 17 หลัก...'} 
              className="bg-slate-50/50 border border-slate-100 pl-6 pr-24 py-4 rounded-[24px] text-[15px] font-bold text-slate-800 w-full sm:w-[400px] outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-mono placeholder:text-slate-300 shadow-inner"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {onLookup && (
                <button 
                  onClick={onLookup}
                  className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all active:scale-90 border border-indigo-100"
                  title="Lookup ข้อมูล"
                >
                  <FaListUl size={16} />
                </button>
              )}
              <button 
                onClick={onSearch}
                className="w-10 h-10 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all active:scale-90 border border-indigo-700"
                title="ค้นหา"
              >
                <FaMagnifyingGlass size={16} />
              </button>
            </div>
          </div>
          
          {onImportExcel && (
            <button 
              onClick={onImportExcel}
              className="bg-emerald-50 text-emerald-700 px-6 py-4 rounded-[24px] text-[14px] font-bold border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-3 active:scale-95"
            >
              <FaRegFileExcel size={18} /> Import Excel
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default RetroactiveSearch;
