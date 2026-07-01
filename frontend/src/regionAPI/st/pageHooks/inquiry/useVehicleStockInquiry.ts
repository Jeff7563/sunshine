import { useCallback, useState } from 'react';
import type { InquiryResultItem } from '@/regionAPI/st/pageHooks/inquiry/types';
import { vehicleStockInquiryApi } from '@/regionAPI/st/st_inquiry_vehicle_stock';
import type { VehicleStockSearchType } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';

export const useVehicleStockInquiry = () => {
  const [results, setResults] = useState<InquiryResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (searchType: VehicleStockSearchType, searchValue: string) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const data = await vehicleStockInquiryApi.search(searchType, searchValue);
      setResults(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to search vehicles';
      setError(message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLookupData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await vehicleStockInquiryApi.getLookupData();
      setResults(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load vehicles';
      setError(message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    results,
    loading,
    error,
    hasSearched,
    handleSearch,
    loadLookupData,
  };
};
