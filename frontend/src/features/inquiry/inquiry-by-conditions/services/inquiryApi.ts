import type {
  InquirySearchParams,
  InquiryResultItem,
} from '../../types';

export const inquiryApi = {
  search: async (params: InquirySearchParams): Promise<InquiryResultItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...uiVehicleInventory];

    if (params.brandId) {
      const brand = uiBrands.find(b => b.id === params.brandId || b.brand_id === params.brandId);
      if (brand) {
        filtered = filtered.filter(item => item.brand === brand.brand_name);
      }
    }

    if (params.modelId) {
      const model = uiModels.find(m => m.id === params.modelId || m.model_id === params.modelId);
      if (model) {
        filtered = filtered.filter(item => item.model === model.model_name);
      }
    }

    if (params.styleId) {
      const style = uiStyles.find(s => s.id === params.styleId);
      if (style) {
        filtered = filtered.filter(item => item.style === style.styleName);
      }
    }

    if (params.colorId) {
      const color = uiColors.find(c => c.id === params.colorId || c.coler_id === params.colorId);
      if (color) {
        filtered = filtered.filter(item => item.color === color.coler_name);
      }
    }

    if (params.ccMin !== undefined) {
      filtered = filtered.filter(item => item.cc >= params.ccMin!);
    }

    if (params.branchId) {
      const branch = uiBranches.find(b => b.id === params.branchId);
      if (branch) {
        filtered = filtered.filter(item => item.countLocation === branch.branch_name);
      }
    }

    if (params.warehouseId) {
      const warehouse = uiWarehouses.find(w => w.id === params.warehouseId);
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
    return uiBrands;
  },

  getModels: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return uiModels;
  },

  getStyles: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return uiStyles;
  },

  getColors: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return uiColors;
  },

  getBranches: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return uiBranches;
  },

  getWarehouses: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return uiWarehouses;
  },
};
