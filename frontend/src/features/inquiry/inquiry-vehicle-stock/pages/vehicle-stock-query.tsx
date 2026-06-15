import { useState, useEffect } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { useInquiry } from '../../hooks/useInquiry';
import type { InquiryResultItem } from '../../types';

import { LookupModal, SectionTitle } from '@/components';
import ContentTabs from '../components/ContentTabs';
import type { VehicleStockData, LookupColumn } from '../components/ContentTabs';
import { mapToVehicleStockData } from '../utils/vehicleDataMapper';

const VehicleStockQueryPage = () => {
    const { results, loading, handleSearch, hasSearched } = useInquiry();
    const [searchType, setSearchType] = useState('chassis');
    const [searchValue, setSearchValue] = useState('');
    const [vehicleData, setVehicleData] = useState<VehicleStockData | null>(null);
    const [showLookupModal, setShowLookupModal] = useState(false);
    const [activeTab, setActiveTab] = useState('details');

    const handleSearchClick = async () => {
        if (!searchValue.trim()) return;


        switch (searchType) {
            case 'chassis':
                handleSearch({});
                break;
            case 'license':
                handleSearch({});
                break;
            case 'ref':
                handleSearch({});
                break;
            case 'key':
                handleSearch({});
                break;
            default:
                handleSearch({});
        }
    };

    const handleVehicleSelect = (item: any) => {
        const vehicle = item as unknown as InquiryResultItem;
        const vehicleStockData = mapToVehicleStockData(vehicle);
        setVehicleData(vehicleStockData);
        setSearchValue(vehicle.chassisNo || '');
        setShowLookupModal(false);
    };


    useEffect(() => {
        if (results.length > 0 && searchValue) {
            const foundVehicle = results[0];
            if (foundVehicle) {
                const vehicleStockData = mapToVehicleStockData(foundVehicle);
                setVehicleData(vehicleStockData);
            }
        }
    }, [results, searchValue]);


    useEffect(() => {
        if (showLookupModal) {
            handleSearch({});
        }
    }, [showLookupModal]);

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

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* Search Bar */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        {searchTypes.map((type) => (
                            <label
                                key={type.id}
                                className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${searchType === type.id
                                    ? 'border-primary-500 bg-primary-50 text-primary-500'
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
                                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${searchType === type.id ? 'border-primary-500' : 'border-gray-300'
                                        }`}
                                >
                                    {searchType === type.id && <div className="w-2 h-2 bg-primary-500 rounded-full" />}
                                </div>
                                <span className="font-medium text-sm">{type.label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-grow">
                            <label className="block text-sm font-medium text-gray-600 mb-1.5">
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
                                    className="bg-primary-500 hover:bg-primary-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-primary-500"
                                >
                                    <FaMagnifyingGlass className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={handleSearchClick}
                            disabled={loading}
                            className="px-8 py-3 bg-primary-500 text-white rounded-xl font-semibold hover:opacity-90 shadow-lg shadow-primary-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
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
                            <SectionTitle as="h3" className="text-lg font-bold text-gray-700">ไม่พบข้อมูลที่ค้นหา</SectionTitle>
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
