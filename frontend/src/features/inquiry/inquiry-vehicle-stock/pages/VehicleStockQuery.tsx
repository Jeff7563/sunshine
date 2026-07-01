import { useState, useEffect, useCallback } from 'react';
import { TbCar } from 'react-icons/tb';
import type { VehicleInquiryResultItem, VehicleStockData, VehicleStockSearchType } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';

import SearchBar from '../components/SearchBar';
import ContentTabs from '../components/ContentTabs';
import { mapToVehicleStockData } from '@/regionAPI/st/pageHooks/inquiry/inquiry-vehicle-stock/utils/vehicleDataMapper';
import { useVehicleStockInquiry } from '@/regionAPI/st/pageHooks/inquiry/useVehicleStockInquiry';
import InquiryPageShell from '../../layout/InquiryPageShell';
import InquiryFilterCard from '../../components/InquiryFilterCard';
import InquiryEmptyState from '../../components/InquiryEmptyState';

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

  const handleReset = useCallback(() => {
    setSearchValue('');
    setVehicleData(null);
    setActiveTab('details');
  }, []);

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
    <InquiryPageShell
      title="สอบถามสต็อกตามเลขตัวถัง, เลขทะเบียน"
      icon={TbCar}
      onSearch={handleSearchClick}
      onReset={handleReset}
      loading={loading}
      searchLabel="ค้นหา"
    >
      <InquiryFilterCard columns={2}>
        <div className="md:col-span-2">
          <SearchBar
            searchType={searchType}
            setSearchType={setSearchType}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
            showLookupModal={showLookupModal}
            setShowLookupModal={setShowLookupModal}
            results={results}
            onVehicleSelect={handleVehicleSelect}
          />
        </div>
      </InquiryFilterCard>

      {!loading && hasSearched && !vehicleData && results.length === 0 && <InquiryEmptyState />}

      {vehicleData && (
        <ContentTabs
          vehicleData={vehicleData}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      )}
    </InquiryPageShell>
  );
};

export default VehicleStockQueryPage;
