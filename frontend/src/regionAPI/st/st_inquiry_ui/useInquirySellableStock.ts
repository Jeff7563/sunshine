import { useState } from 'react';
import type { SellableStockSearchParams, SellableStockResult } from '@/regionAPI/st/st_inquiry_sellable_stock/types';



export const useInquirySellableStock = () => {
  const [results, setResults] = useState<SellableStockResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (params: SellableStockSearchParams) => {
    setLoading(true);
    setHasSearched(true);

    try {
      const { inquirySellableStockApi } = await import('@/regionAPI/st/st_inquiry_sellable_stock');
      const response = await inquirySellableStockApi.search(params);
      setResults(response);
    } catch (error) {
      console.error('Failed to search sellable stock:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResults([]);
    setHasSearched(false);
    setLoading(false);
  };

  return {
    results,
    loading,
    handleSearch,
    resetForm,
    hasSearched,
  };
};
