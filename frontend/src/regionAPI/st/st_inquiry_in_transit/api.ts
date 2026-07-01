import { ogBranchAPI } from '@/regionAPI/og/og_branch/api';
import { stStockReportAPI } from '@/regionAPI/st/st_stock_report/api';
import type {
  InquiryInTransitFilters,
  InquiryInTransitResult,
} from '@/regionAPI/st/pageHooks/inquiry/useInquiryInTransit';

export const inquiryInTransitApi = {
  getBranches: async () => {
    const rows = await ogBranchAPI.list();
    return rows.map((branch) => ({
      id: branch.og_branch_id,
      branch_code: branch.og_branch_code,
      branch_name: branch.og_branch_name,
    }));
  },

  searchInTransit: async (filters: InquiryInTransitFilters): Promise<InquiryInTransitResult[]> => {
    const rows = await stStockReportAPI.getInTransit({
      fromBranchId: filters.fromBranchId,
      toBranchId: filters.toBranchId,
      startDate: filters.startDate,
      endDate: filters.endDate,
    });
    return rows as InquiryInTransitResult[];
  },
};
