import { useState, useEffect } from 'react';
import { FaHandPointRight, FaMagnifyingGlass } from 'react-icons/fa6';
import type { InquiryResultItem } from '../../types';

import LookupModal from '../../components/LookupModal';
import ContentTabs from '../components/ContentTabs';
import type { VehicleStockData, LookupColumn } from '../components/ContentTabs';
import { mapToVehicleStockData } from '../utils/vehicleDataMapper';
import { useVehicleStockInquiry } from '../hooks/useVehicleStockInquiry';
import type { VehicleStockSearchType } from '../services/vehicleStockInquiryApi';

const searchTypeOptions: { id: VehicleStockSearchType; label: string }[] = [
    { id: 'chassis', label: 'เลขตัวถัง' },
    { id: 'license', label: 'เลขทะเบียน' },
    { id: 'ref', label: 'เลขที่อ้างอิง' },
    { id: 'key', label: 'เลขกุญแจ' },
];

const getValueBySearchType = (vehicle: InquiryResultItem, searchType: VehicleStockSearchType): string => {
    if (searchType === 'chassis') return vehicle.chassisNo || '';
    if (searchType === 'license') return (vehicle as InquiryResultItem & { license?: string }).license || '';
    if (searchType === 'ref') return vehicle.contractNo || '';
    return vehicle.keyNo || '';
};

const VehicleStockQueryPage = () => {
    const { results, loading, handleSearch, loadLookupData, hasSearched } = useVehicleStockInquiry();
    const [searchType, setSearchType] = useState<VehicleStockSearchType>('chassis');
    const [searchValue, setSearchValue] = useState('');
    const [vehicleData, setVehicleData] = useState<VehicleStockData | null>(null);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [activeTab, setActiveTab] = useState('details');

    const handleSearchClick = async () => {
        const keyword = searchValue.trim();
        if (!keyword) return;

        await handleSearch(searchType, keyword);
    };

    const handleVehicleSelect = (item: Record<string, unknown>) => {
        const vehicle = item as unknown as InquiryResultItem;
        const vehicleStockData = mapToVehicleStockData(vehicle);
        setVehicleData(vehicleStockData);
        setSearchValue(getValueBySearchType(vehicle, searchType));
        setShowLookupModal(false);
    };

    useEffect(() => {
        if (!hasSearched) {
            return;
        }

        if (results.length > 0) {
            const foundVehicle = results[0];
            if (foundVehicle) {
                const vehicleStockData = mapToVehicleStockData(foundVehicle);
                setVehicleData(vehicleStockData);
            }
            return;
        }

        setVehicleData(null);
    }, [results, hasSearched]);

    useEffect(() => {
        if (showLookupModal) {
            loadLookupData();
        }
    }, [showLookupModal, loadLookupData]);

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

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* Search Bar */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">


                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="w-full sm:w-56">
                            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                                เงื่อนไขค้นหา
                            </label>
                            <select
                                value={searchType}
                                onChange={(e) => setSearchType(e.target.value as VehicleStockSearchType)}
                                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-0 focus:border-gray-300 outline-none transition-all"
                            >
                                {searchTypeOptions.map((option) => (
                                    <option key={option.id} value={option.id}>{option.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex-grow">
                            <label className="block text-sm font-semibold text-gray-600 mb-1.5">
                                Value
                            </label>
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
                            onClick={handleSearchClick}
                            disabled={loading}
                            className="px-8 py-3 bg-orangeUKH text-white rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-orangeUKH/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {loading ? 'กำลังค้นหา...' : 'ค้นหาข้อมูล'}
                        </button>
                    </div>
                </div>

                {/* Lookup Modal */}
                <LookupModal
                    open={showLookupModal}
                    title="ค้นหาข้อมูลรถ"
                    columns={vehicleLookupColumns}
                    data={results}
                    onSelect={handleVehicleSelect}
                    onClose={() => setShowLookupModal(false)}
                />

                {/* No Results State */}
                {!loading && hasSearched && !vehicleData && results.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                <FaMagnifyingGlass className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-700">ไม่พบข้อมูลที่ค้นหา</h3>
                            <p className="text-sm text-gray-500">ลองเปลี่ยนเงื่อนไขการค้นหาแล้วลองใหม่อีกครั้ง</p>
                        </div>
                    </div>
                )}

                {/* Data Display Content */}
                {vehicleData && (
                    <ContentTabs
                        vehicleData={vehicleData}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                    />
                )}
            </div>
        </div>
    );
};

export default VehicleStockQueryPage;
