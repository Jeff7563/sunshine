import type {
  InquirySearchParams,
  InquiryResultItem,
} from '../../types';
import {
  mockBrands,
  mockModels,
  mockStyles,
  mockColors,
  mockBranches,
  mockWarehouses,
  mockVehicleInventory,
} from '../../mocks/vehicleInventory.mocks';

export const inquiryApi = {
  search: async (params: InquirySearchParams): Promise<InquiryResultItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...mockVehicleInventory];

    if (params.brandId) {
      const brand = mockBrands.find(b => b.id === params.brandId || b.brand_id === params.brandId);
      if (brand) {
        filtered = filtered.filter(item => item.brand === brand.brand_name);
      }
    }

    if (params.modelId) {
      const model = mockModels.find(m => m.id === params.modelId || m.model_id === params.modelId);
      if (model) {
        filtered = filtered.filter(item => item.model === model.model_name);
      }
    }

    if (params.styleId) {
      const style = mockStyles.find(s => s.id === params.styleId);
      if (style) {
        filtered = filtered.filter(item => item.style === style.styleName);
      }
    }

    if (params.colorId) {
      const color = mockColors.find(c => c.id === params.colorId || c.coler_id === params.colorId);
      if (color) {
        filtered = filtered.filter(item => item.color === color.coler_name);
      }
    }

    if (params.ccMin !== undefined) {
      filtered = filtered.filter(item => item.cc >= params.ccMin!);
    }

    if (params.branchId) {
      const branch = mockBranches.find(b => b.id === params.branchId);
      if (branch) {
        filtered = filtered.filter(item => item.countLocation === branch.branch_name);
      }
    }

    if (params.warehouseId) {
      const warehouse = mockWarehouses.find(w => w.id === params.warehouseId);
      if (warehouse) {
        filtered = filtered.filter(item => item.warehouse === warehouse.warehouse_name);
      }
    }

    if (params.status) {
      filtered = filtered.filter(item => item.status === params.status);
    }

    if (params.includeTransferring) {
      filtered = filtered.filter(item => item.isTransferring === true);
    }

    if (params.totalCount !== undefined) {
      filtered = filtered.slice(0, params.totalCount);
    }

    return filtered;
  },

  getBrands: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockBrands;
  },

  getModels: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockModels;
  },

  getStyles: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockStyles;
  },

  getColors: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockColors;
  },

  getBranches: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockBranches;
  },

  getWarehouses: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockWarehouses;
  },
};
