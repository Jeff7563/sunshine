import { SectionTitle } from '@/components';
import { useState, useEffect, useCallback } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import type { VehicleInquiryResultItem, VehicleStockData, VehicleStockSearchType } from '../types';

import SearchBar from '../components/SearchBar';
import ContentTabs from '../components/ContentTabs';
import { mapToVehicleStockData } from '../utils/vehicleDataMapper';
import { useVehicleStockInquiry } from '../hooks/useVehicleStockInquiry';

const getValueBySearchType = (vehicle: VehicleInquiryResultItem, searchType: VehicleStockSearchType): string => {
    if (searchType === 'chassis') return vehicle.chassisNo || '';
    if (searchType === 'license') return vehicle.license || '';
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

    const handleSearchClick = useCallback(async () => {
        const keyword = searchValue.trim();
        if (!keyword) return;
        await handleSearch(searchType, keyword);
    }, [searchValue, searchType, handleSearch]);

    const handleVehicleSelect = useCallback((item: Record<string, unknown>) => {
        const vehicle = item as unknown as VehicleInquiryResultItem;
        setVehicleData(mapToVehicleStockData(vehicle));
        setSearchValue(getValueBySearchType(vehicle, searchType));
        setShowLookupModal(false);
    }, [searchType]);

    useEffect(() => {
        if (!hasSearched) {
            return;
        }

        if (results.length > 0) {
            const foundVehicle = results[0];
            if (foundVehicle) {
                setVehicleData(mapToVehicleStockData(foundVehicle));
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

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                <SearchBar
                    searchType={searchType}
                    setSearchType={setSearchType}
                    searchValue={searchValue}
                    setSearchValue={setSearchValue}
                    loading={loading}
                    onSearch={handleSearchClick}
                    showLookupModal={showLookupModal}
                    setShowLookupModal={setShowLookupModal}
                    results={results}
                    onVehicleSelect={handleVehicleSelect}
                />

                {/* No Results State */}
                {!loading && hasSearched && !vehicleData && results.length === 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                <FaMagnifyingGlass className="w-8 h-8 text-gray-400" />
                            </div>
                            <SectionTitle as="h3" className="text-lg font-bold text-gray-700">เนเธกเนเธเธเธเนเธญเธกเธนเธฅเธ—เธตเนเธเนเธเธซเธฒ</SectionTitle>
                            <p className="text-sm text-gray-500">เธฅเธญเธเน€เธเธฅเธตเนเธขเธเน€เธเธทเนเธญเธเนเธเธเธฒเธฃเธเนเธเธซเธฒเนเธฅเนเธงเธฅเธญเธเนเธซเธกเนเธญเธตเธเธเธฃเธฑเนเธ</p>
                        </div>
                    </div>
                )}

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
