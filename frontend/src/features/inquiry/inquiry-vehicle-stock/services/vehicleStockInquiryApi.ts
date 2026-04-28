import type { InquiryResultItem } from '../../types';
import { inquiryApi } from '../../inquiry-by-conditions/services/inquiryApi';

export type VehicleStockSearchType = 'chassis' | 'license' | 'ref' | 'key';

const getSearchValueByType = (item: InquiryResultItem, searchType: VehicleStockSearchType): string => {
  if (searchType === 'chassis') {
    return item.chassisNo ?? '';
  }

  if (searchType === 'license') {
    return (item as InquiryResultItem & { license?: string }).license ?? '';
  }

  if (searchType === 'ref') {
    return item.contractNo ?? '';
  }

  return item.keyNo ?? '';
};

const containsMatch = (source: string, keyword: string) => {
  return source.toLowerCase().includes(keyword.toLowerCase());
};

export const vehicleStockInquiryApi = {
  search: async (searchType: VehicleStockSearchType, keyword: string): Promise<InquiryResultItem[]> => {
    const normalizedKeyword = keyword.trim();

    if (!normalizedKeyword) {
      return [];
    }

    const allVehicles = await inquiryApi.search({});

    return allVehicles.filter((item) => {
      const fieldValue = getSearchValueByType(item, searchType);
      return containsMatch(fieldValue, normalizedKeyword);
    });
  },

  getLookupData: async (): Promise<InquiryResultItem[]> => {
    return inquiryApi.search({});
  },
};
