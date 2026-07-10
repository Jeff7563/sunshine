import type {
  InquirySearchParams,
  InquiryResultItem,
} from '@/regionAPI/st/st_inquiry_ui/types';
import { pdProductBrandAPI } from '@/regionAPI/pd/pd_product_brand/api';
import { pdProductModelAPI } from '@/regionAPI/pd/pd_product_model/api';
import { pdProductStyleAPI } from '@/regionAPI/pd/pd_product_style/api';
import { pdProductColorAPI } from '@/regionAPI/pd/pd_product_color/api';
import { ogBranchAPI } from '@/regionAPI/og/og_branch/api';
import { stWarehousesAPI } from '@/regionAPI/st/st_warehouses/api';
import { stStockVehicleAPI } from '@/regionAPI/st/st_stock_vehicle/api';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';

const mapVehicleToResult = (vehicle: MasterVehicle): InquiryResultItem => ({
  model: vehicle.model_name,
  style: vehicle.sub_model || vehicle.type_code || '',
  brand: vehicle.brand_name,
  color: vehicle.color_name,
  cc: vehicle.engine_size,
  status: vehicle.condition === 'ใหม่' ? 'N' : 'O',
  chassisNo: vehicle.chassis_no,
  engineNo: vehicle.engine_no,
  keyNo: vehicle.key_no || '',
  transferNotifyNo: vehicle.transfer_no,
  transferNotifyDate: vehicle.transfer_date,
  countLocation: vehicle.branch_name,
  receivingNo: vehicle.receive_id,
  receivingDate: vehicle.receive_date,
  saleDate: vehicle.sale_date,
  saleType: vehicle.sale_type,
  contractNo: vehicle.contract_no,
  warehouse: vehicle.warehouse_name,
  isTransferring: false,
});

export const inquiryApi = {
  search: async (params: InquirySearchParams): Promise<InquiryResultItem[]> => {
    const vehicles = await stStockVehicleAPI.getAll();
    let filtered = vehicles.map(mapVehicleToResult);

    if (params.brandId) {
      const brands = await pdProductBrandAPI.listBrands();
      const brand = brands.find((item) => item.id === params.brandId);
      if (brand) {
        filtered = filtered.filter((item) => item.brand === brand.name);
      }
    }

    if (params.modelId) {
      const models = await pdProductModelAPI.listModels();
      const model = models.find((item) => item.id === params.modelId);
      if (model) {
        filtered = filtered.filter((item) => item.model === model.name);
      }
    }

    if (params.styleId) {
      const styles = await pdProductStyleAPI.listStyles();
      const style = styles.find((item) => item.pd_product_style_id === params.styleId);
      if (style) {
        filtered = filtered.filter((item) => item.style === style.pd_product_style_name);
      }
    }

    if (params.colorId) {
      const colors = await pdProductColorAPI.listColors();
      const color = colors.find((item) => item.id === params.colorId);
      if (color) {
        filtered = filtered.filter((item) => item.color === color.name);
      }
    }

    if (params.ccMin !== undefined) {
      filtered = filtered.filter((item) => item.cc >= params.ccMin!);
    }

    if (params.branchId) {
      const branches = await ogBranchAPI.list();
      const branch = branches.find((item) => item.og_branch_id === params.branchId);
      if (branch) {
        filtered = filtered.filter((item) => item.countLocation === branch.og_branch_name);
      }
    }

    if (params.warehouseId) {
      const warehouses = await stWarehousesAPI.list();
      const warehouse = warehouses.find((item) => item.id === params.warehouseId);
      if (warehouse) {
        filtered = filtered.filter((item) => item.warehouse === warehouse.warehouse_name);
      }
    }

    if (params.status) {
      filtered = filtered.filter((item) => item.status === params.status);
    }

    if (params.includeTransferring) {
      filtered = filtered.filter((item) => item.isTransferring === true);
    }

    if (params.totalCount !== undefined) {
      filtered = filtered.slice(0, params.totalCount);
    }

    return filtered;
  },

  getBrands: async () => {
    const rows = await pdProductBrandAPI.listBrands();
    return rows.map((brand) => ({
      id: brand.id,
      brand_id: brand.id,
      brand_name: brand.name,
    }));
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
    return rows.map((color) => ({
      id: color.id,
      coler_id: color.id,
      coler_name: color.name,
    }));
  },

  getBranches: async () => {
    const rows = await ogBranchAPI.list();
    return rows.map((branch) => ({
      id: branch.og_branch_id,
      branch_code: branch.og_branch_code,
      branch_name: branch.og_branch_name,
      address: '',
      is_active: branch.og_branch_status,
    }));
  },

  getWarehouses: async () => {
    const rows = await stWarehousesAPI.list();
    return rows.map((warehouse) => ({
      id: warehouse.id,
      warehouse_code: warehouse.warehouse_code,
      warehouse_name: warehouse.warehouse_name,
      branch_id: warehouse.og_branch_id ?? 0,
      location: warehouse.location_text,
      is_active: warehouse.is_active,
    }));
  },
};
