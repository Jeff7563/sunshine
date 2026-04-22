import { FaMagnifyingGlass } from 'react-icons/fa6';
import LookupModal, { type LookupColumn } from '../../../stock/components/LookupModal';
import type { InquiryResultItem } from '../../../inquiry/types';

interface SearchBarProps {
    searchType: string;
    setSearchType: (type: string) => void;
    searchValue: string;
    setSearchValue: (value: string) => void;
    loading: boolean;
    onSearch: () => void;
    showLookupModal: boolean;
    setShowLookupModal: (show: boolean) => void;
    results: InquiryResultItem[];
    onVehicleSelect: (item: Record<string, unknown>) => void;
}

const searchTypes = [
    { id: 'chassis', label: 'เลขตัวถัง' },
    { id: 'license', label: 'เลขทะเบียน' },
    { id: 'ref', label: 'เลขที่อ้างอิง' },
    { id: 'key', label: 'เลขกุญแจ' },
];

const vehicleLookupColumns: LookupColumn[] = [
    { key: 'chassisNo', label: 'เลขตัวถัง' },
    { key: 'engineNo', label: 'เลขเครื่อง' },
    { key: 'license', label: 'เลขทะเบียน' },
    { key: 'keyNo', label: 'เลขกุญแจ' },
    { key: 'status', label: 'สถานะการขาย' },
    { key: 'reservationNo', label: 'เลขที่จอง' },
    { key: 'contractNo', label: 'เลขที่อ้างอิง' },
    { key: 'brand', label: 'ยี่ห้อ' },
    { key: 'model', label: 'รุ่นรถ' },
    { key: 'style', label: 'แบบ' },
    { key: 'color', label: 'สี' },
    { key: 'cc', label: 'ขนาด' },
    { key: 'countLocation', label: 'สาขา' },
    { key: 'warehouse', label: 'คลังที่เก็บ' },
];

const SearchBar = ({
    searchType,
    setSearchType,
    searchValue,
    setSearchValue,
    loading,
    onSearch,
    showLookupModal,
    setShowLookupModal,
    results,
    onVehicleSelect,
}: SearchBarProps) => {
    return (
        <>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    {searchTypes.map((type) => (
                        <label
                            key={type.id}
                            className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                                searchType === type.id
                                    ? 'border-orangeUKH bg-orange-50 text-orangeUKH'
                                    : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                            }`}
                        >
                            <input
                                type="radio"
                                className="hidden"
                                name="searchType"
                                checked={searchType === type.id}
                                onChange={() => setSearchType(type.id)}
                            />
                            <div
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                    searchType === type.id ? 'border-orangeUKH' : 'border-gray-300'
                                }`}
                            >
                                {searchType === type.id && <div className="w-2 h-2 bg-orangeUKH rounded-full" />}
                            </div>
                            <span className="font-medium text-sm">{type.label}</span>
                        </label>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-grow">
                        <label className="block text-sm font-semibold text-gray-600 mb-1.5">Value</label>
                        <div className="flex w-full group">
                            <input
                                type="text"
                                placeholder="ระบุค่าที่ต้องการค้นหา..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="flex-grow pl-4 py-2.5 rounded-l-xl border border-gray-200 border-r-0 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowLookupModal(true)}
                                className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
                            >
                                <FaMagnifyingGlass className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={onSearch}
                        disabled={loading}
                        className="px-8 py-3 bg-orangeUKH text-white rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-orangeUKH/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {loading ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
                    </button>
                </div>
            </div>

            <LookupModal
                open={showLookupModal}
                title="ค้นหาข้อมูลรถ"
                columns={vehicleLookupColumns}
                data={results}
                onSelect={onVehicleSelect}
                onClose={() => setShowLookupModal(false)}
            />
        </>
    );
};

export default SearchBar;
