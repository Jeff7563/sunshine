import type {
  InquiryByReceivingDateSearchParams,
  InquiryByReceivingDateResultItem,
} from '@/regionAPI/st/st_inquiry_by_receiving_date/types';
import { stStockVehicleAPI } from '@/regionAPI/st/st_stock_vehicle/api';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import { pdProductBrandAPI } from '@/regionAPI/pd/pd_product_brand/api';
import { pdProductModelAPI } from '@/regionAPI/pd/pd_product_model/api';
import { ogBranchAPI } from '@/regionAPI/og/og_branch/api';
import { stWarehousesAPI } from '@/regionAPI/st/st_warehouses/api';

const mapVehicle = (vehicle: MasterVehicle): InquiryByReceivingDateResultItem => ({
  brand: vehicle.brand_name,
  model: vehicle.model_name,
  style: vehicle.sub_model || vehicle.type_code || '',
  color: vehicle.color_name,
  cc: String(vehicle.engine_size ?? ''),
  status: vehicle.condition === 'ใหม่' ? 'N' : 'O',
  chassisNo: vehicle.chassis_no,
  engineNo: vehicle.engine_no,
  keyNo: vehicle.key_no || '',
  receivingDate: vehicle.receive_date,
  warehouse: vehicle.warehouse_name,
  branch: vehicle.branch_name,
});

export const inquiryByReceivingDateApi = {
  search: async (
    params: InquiryByReceivingDateSearchParams,
  ): Promise<InquiryByReceivingDateResultItem[]> => {
    const vehicles = await stStockVehicleAPI.getAll();
    let filtered = vehicles.map(mapVehicle);

    if (params.fromDate) {
      filtered = filtered.filter((item) => item.receivingDate && item.receivingDate >= params.fromDate!);
    }
    if (params.toDate) {
      filtered = filtered.filter((item) => item.receivingDate && item.receivingDate <= params.toDate!);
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
