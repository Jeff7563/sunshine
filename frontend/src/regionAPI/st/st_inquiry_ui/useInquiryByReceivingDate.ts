import { useState } from 'react';
import type { InquiryByReceivingDateSearchParams, InquiryByReceivingDateResultItem } from '@/regionAPI/st/st_inquiry_by_receiving_date/types';
import { inquiryByReceivingDateApi } from '@/regionAPI/st/st_inquiry_by_receiving_date';

export const useInquiryByReceivingDate = () => {
  const [searchParams, setSearchParams] = useState<InquiryByReceivingDateSearchParams>({});
  const [results, setResults] = useState<InquiryByReceivingDateResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (params?: InquiryByReceivingDateSearchParams) => {
    const finalParams = { ...searchParams, ...params };
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const data = await inquiryByReceivingDateApi.search(finalParams);
      setResults(data);
      setSearchParams(finalParams);
    } catch (err: any) {
      setError(err.message || 'Failed to search vehicles by receiving date');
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
