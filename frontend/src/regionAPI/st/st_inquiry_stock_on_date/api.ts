import type {
  StockOnDateSearchParams,
  StockOnDateResultItem,
} from '@/regionAPI/st/st_inquiry_stock_on_date/types';
import { stStockVehicleAPI } from '@/regionAPI/st/st_stock_vehicle/api';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import { pdProductBrandAPI } from '@/regionAPI/pd/pd_product_brand/api';
import { pdProductModelAPI } from '@/regionAPI/pd/pd_product_model/api';
import { pdProductStyleAPI } from '@/regionAPI/pd/pd_product_style/api';
import { pdProductColorAPI } from '@/regionAPI/pd/pd_product_color/api';
import { ogBranchAPI } from '@/regionAPI/og/og_branch/api';
import { stWarehousesAPI } from '@/regionAPI/st/st_warehouses/api';

const mapVehicle = (vehicle: MasterVehicle): StockOnDateResultItem => ({
  brand: vehicle.brand_name,
  model: vehicle.model_name,
  style: vehicle.sub_model || vehicle.type_code || '',
  color: vehicle.color_name,
  cc: Number(vehicle.engine_size ?? 0),
  status: vehicle.condition === 'ใหม่' ? 'N' : 'O',
  chassisNo: vehicle.chassis_no,
  engineNo: vehicle.engine_no,
  keyNo: vehicle.key_no || '',
  receivingDate: vehicle.receive_date,
  warehouse: vehicle.warehouse_name,
  branch: vehicle.branch_name,
});

export const stockOnDateApi = {
  search: async (params: StockOnDateSearchParams): Promise<StockOnDateResultItem[]> => {
    const vehicles = await stStockVehicleAPI.getAll();
    let filtered = vehicles.map(mapVehicle);

    if (params.asOfDate) {
      filtered = filtered.filter((item) => {
        if (!item.receivingDate) return false;
        return item.receivingDate <= params.asOfDate!;
      });
    }
    if (params.brandId) {
      const brands = await pdProductBrandAPI.listBrands();
      const brand = brands.find((b) => b.id === params.brandId);
      if (brand) filtered = filtered.filter((item) => item.brand === brand.name);
    }
    if (params.branchId) {
      const branches = await ogBranchAPI.list();
      const branch = branches.find((b) => b.og_branch_id === params.branchId);
      if (branch) filtered = filtered.filter((item) => item.branch === branch.og_branch_name);
    }
    if (params.warehouseId) {
      const warehouses = await stWarehousesAPI.list();
      const warehouse = warehouses.find((w) => w.id === params.warehouseId);
      if (warehouse) filtered = filtered.filter((item) => item.warehouse === warehouse.warehouse_name);
    }

    return filtered;
  },

  getBrands: async () => {
    const rows = await pdProductBrandAPI.listBrands();
    return rows.map((brand) => ({ id: brand.id, brand_id: brand.id, brand_name: brand.name }));
  },

  getModels: async () => {
    const rows = await pdProductModelAPI.listModels();
    return rows.map((model) => ({
      id: model.id,
      model_id: model.id,
      model_name: model.name,
      brand_name: '',
    }));
  },

  getStyles: async () => {
    const rows = await pdProductStyleAPI.listStyles();
    return rows.map((style) => ({
      id: style.pd_product_style_id,
      styleName: style.pd_product_style_name,
      brand: '',
      model: '',
      details: style.remark || '',
      note: '',
      limit: 0,
    }));
  },

  getColors: async () => {
    const rows = await pdProductColorAPI.listColors();
    return rows.map((color) => ({ id: color.id, coler_id: color.id, coler_name: color.name }));
  },

  getBranches: async () => {
    const rows = await ogBranchAPI.list();
    return rows.map((branch) => ({
      id: branch.og_branch_id,
      branch_code: branch.og_branch_code,
      branch_name: branch.og_branch_name,
    }));
  },

  getWarehouses: async () => {
    const rows = await stWarehousesAPI.list();
    return rows.map((warehouse) => ({
      id: warehouse.id,
      warehouse_code: warehouse.warehouse_code,
      warehouse_name: warehouse.warehouse_name,
    }));
  },
};
