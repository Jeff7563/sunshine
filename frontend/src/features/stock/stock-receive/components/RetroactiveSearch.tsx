import { FaMagnifyingGlass } from 'react-icons/fa6';
import { TbSearch } from 'react-icons/tb';

interface RetroactiveSearchProps {
  searchType: 'receive_id' | 'chassis_no';
  setSearchType: (type: 'receive_id' | 'chassis_no') => void;
  searchValue: string;
  setSearchValue: (v: string) => void;
  onSearch: () => void;
  labelCls: string;
  inputCls: string;
}

const RetroactiveSearch = ({
  searchType,
  setSearchType,
  searchValue,
  setSearchValue,
  onSearch,
  labelCls,
  inputCls
}: RetroactiveSearchProps) => {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <TbSearch className="w-4 h-4 text-accent-500" />
        <h3 className="text-sm font-bold text-gray-700">ค้นหาเอกสารรับเข้า</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
        <div>
          <label className={labelCls}>ค้นหาด้วย</label>
          <select
            value={searchType}
            onChange={(e) => {
              setSearchType(e.target.value as 'receive_id' | 'chassis_no');
              setSearchValue('');
            }}
            className={`${inputCls} cursor-pointer`}
          >
            <option value="receive_id">เลขที่รับเข้า</option>
            <option value="chassis_no">เลขตัวถัง</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={labelCls}>{searchType === 'receive_id' ? 'เลขที่รับเข้า' : 'เลขตัวถัง'}</label>
          <input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            className={inputCls}
            placeholder={searchType === 'receive_id' ? 'เช่น DIRC-260400001' : 'เช่น MLHKF1107R5100001'}
          />
        </div>
        <button
          onClick={onSearch}
          className="flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-accent-200 transition-all"
        >
          <FaMagnifyingGlass className="w-3 h-3" />
          ค้นหา
        </button>
      </div>
    </section>
  );
};

export default RetroactiveSearch;
