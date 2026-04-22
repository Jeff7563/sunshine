import { useState } from 'react';
import type { SellableStockSearchParams, SellableStockResult } from '../types';



export const useInquirySellableStock = () => {
  const [results, setResults] = useState<SellableStockResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (params: SellableStockSearchParams) => {
    setLoading(true);
    setHasSearched(true);

    try {
      const { inquirySellableStockApi } = await import('../services/inquirySellableStockApi');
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
