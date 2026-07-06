import { useState } from 'react';
import type { StockOnDateSearchParams, StockOnDateResultItem } from '@/regionAPI/st/st_inquiry_stock_on_date/types';
import { stockOnDateApi } from '@/regionAPI/st/st_inquiry_stock_on_date';

export const useStockOnDate = () => {
  const [searchParams, setSearchParams] = useState<StockOnDateSearchParams>({});
  const [results, setResults] = useState<StockOnDateResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (params?: StockOnDateSearchParams) => {
    const finalParams = { ...searchParams, ...params };
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const data = await stockOnDateApi.search(finalParams);
      setResults(data);
      setSearchParams(finalParams);
    } catch (err: any) {
      setError(err.message || 'Failed to search stock on date');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSearchParams({});
    setResults([]);
    setError(null);
    setHasSearched(false);
  };

  return {
    searchParams,
    results,
    loading,
    error,
    handleSearch,
    resetForm,
    hasSearched,
  };
};
