import type { InquiryResultItem } from '@/regionAPI/st/pageHooks/inquiry/types';
import { stStockVehicleAPI } from '@/regionAPI/st/st_stock_vehicle/api';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import type { VehicleStockSearchType } from '@/regionAPI/st/st_inquiry_vehicle_stock/types';

const mapVehicleToResult = (vehicle: MasterVehicle): InquiryResultItem & { license?: string } => ({
  model: vehicle.model_name,
  style: vehicle.sub_model || vehicle.type_code || '',
  brand: vehicle.brand_name,
  color: vehicle.color_name,
  cc: vehicle.engine_size,
  status: vehicle.condition === 'ใหม่' ? 'N' : 'O',
  chassisNo: vehicle.chassis_no,
  engineNo: vehicle.engine_no,
  keyNo: vehicle.key_no || '',
  license: vehicle.license_plate,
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

const getSearchValueByType = (
  item: InquiryResultItem & { license?: string },
  searchType: VehicleStockSearchType
): string => {
  if (searchType === 'chassis') return item.chassisNo ?? '';
  if (searchType === 'license') return item.license ?? '';
  if (searchType === 'ref') return item.contractNo ?? '';
  return item.keyNo ?? '';
};

const containsMatch = (source: string, keyword: string) =>
  source.toLowerCase().includes(keyword.toLowerCase());

export const vehicleStockInquiryApi = {
  search: async (searchType: VehicleStockSearchType, keyword: string): Promise<InquiryResultItem[]> => {
    const normalizedKeyword = keyword.trim();
    if (!normalizedKeyword) return [];

    const vehicles = await stStockVehicleAPI.getAll();
    return vehicles
      .map(mapVehicleToResult)
      .filter((item) => containsMatch(getSearchValueByType(item, searchType), normalizedKeyword));
  },

  getLookupData: async (): Promise<InquiryResultItem[]> => {
    const vehicles = await stStockVehicleAPI.getAll();
    return vehicles.map(mapVehicleToResult);
  },
};
