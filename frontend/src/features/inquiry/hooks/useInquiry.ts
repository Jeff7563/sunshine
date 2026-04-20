import { useState, useEffect } from 'react';
import type { InquirySearchParams, InquiryResultItem } from '../types';
import { inquiryApi } from '../services/inquiryApi';

export const useInquiry = () => {
  const [searchParams, setSearchParams] = useState<InquirySearchParams>({});
  const [results, setResults] = useState<InquiryResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (params?: InquirySearchParams) => {
    const finalParams = { ...searchParams, ...params };
    setLoading(true);
    setError(null);

    try {
      const data = await inquiryApi.search(finalParams);
      setResults(data);
      setSearchParams(finalParams);
    } catch (err: any) {
      setError(err.message || 'Failed to search vehicles');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSearchParams({});
    setResults([]);
    setError(null);
  };

  return {
    searchParams,
    results,
    loading,
    error,
    handleSearch,
    resetForm,
  };
};

export default useInquiry;
