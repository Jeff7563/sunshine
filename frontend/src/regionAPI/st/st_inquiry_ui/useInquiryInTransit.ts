import { useState } from 'react';
import { inquiryInTransitApi } from '@/regionAPI/st/st_inquiry_in_transit';

export interface InquiryInTransitFilters {
  fromBranchId?: number;
  toBranchId?: number;
  startDate?: string;
  endDate?: string;
}

export interface InquiryInTransitResult {
  fromBranchId: number;
  fromBranchCode: string;
  fromBranchName: string;
  toBranchId: number;
  toBranchCode: string;
  toBranchName: string;
  documentNo: string;
  transferDate: string;
  brand: string;
  model: string;
  style: string;
  color: string;
  size: string;
  chassisNo: string;
  engineNo: string;
  note?: string;
}

export const useInquiryInTransit = () => {
  const [results, setResults] = useState<InquiryInTransitResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (filters: InquiryInTransitFilters) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const data = await inquiryInTransitApi.searchInTransit(filters);
      setResults(data);
    } catch (error) {
      console.error('Error searching in-transit vehicles:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResults([]);
    setHasSearched(false);
  };

  return {
    results,
    loading,
    handleSearch,
    resetForm,
    hasSearched,
  };
};