import type { InquiryResultItem } from '../../types';
import { mockVehicleInventory } from '../../mocks/vehicleInventory.mocks';
import type { VehicleStockSearchType } from '../types';

const getSearchValueByType = (item: InquiryResultItem & { license?: string }, searchType: VehicleStockSearchType): string => {
  if (searchType === 'chassis') {
    return item.chassisNo ?? '';
  }

  if (searchType === 'license') {
    return item.license ?? '';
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

    await new Promise(resolve => setTimeout(resolve, 300));

    return mockVehicleInventory.filter((item) => {
      const fieldValue = getSearchValueByType(item, searchType);
      return containsMatch(fieldValue, normalizedKeyword);
    });
  },

  getLookupData: async (): Promise<InquiryResultItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [...mockVehicleInventory];
  },
};
