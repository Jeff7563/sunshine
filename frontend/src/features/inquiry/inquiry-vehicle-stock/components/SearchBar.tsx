import { FaHandPointRight } from 'react-icons/fa6';
import LookupModal from '../../components/LookupModal';
import type { InquiryResultItem } from '../../types';
import { VEHICLE_LOOKUP_COLUMNS } from '../constants';
import type { VehicleStockSearchType } from '../types';

interface SearchBarProps {
    searchType: VehicleStockSearchType;
    setSearchType: (type: VehicleStockSearchType) => void;
    searchValue: string;
    setSearchValue: (value: string) => void;
    loading: boolean;
    onSearch: () => void;
    showLookupModal: boolean;
    setShowLookupModal: (show: boolean) => void;
    results: InquiryResultItem[];
    onVehicleSelect: (item: Record<string, unknown>) => void;
}



const SearchBar = ({
    
    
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
                                <FaHandPointRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={onSearch}
                        disabled={loading}
                        className="px-8 h-[42px] sm:self-end bg-orangeUKH text-white rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-orangeUKH/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {loading ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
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
