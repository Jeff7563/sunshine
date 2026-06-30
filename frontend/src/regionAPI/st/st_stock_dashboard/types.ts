export type StockDocumentType = 'รับเข้าสต็อก' | 'โอนย้ายสต็อก' | 'แจ้งซ่อม/ต้นทุน' | 'เรียกคืนรถ';
export type StockDashboardStatus = 'pending' | 'completed' | 'cancelled' | 'in_progress';
export type VehicleType = 'new' | 'used';
export type StockDashboardVehicleCondition = 'new' | 'old';

export type StockDashboardCase = {
  id: string | number;
  documentNo: string;
  documentType: StockDocumentType;
  date: string;
  branch: string;
  chassisNo: string;
  licensePlate?: string;
  sourceWarehouse?: string;
  destinationWarehouse?: string;
  status: StockDashboardStatus;
  vehicleType: VehicleType;
  vehicleCondition: StockDashboardVehicleCondition;
};

export interface StockDashboardFilters {
  searchTerm: string;
  branch: string;
  documentType: string;
  status: string;
  dateFrom: string;
  dateTo: string;
  vehicleType: string;
  vehicleCondition: string;
  source: string;
  openForSale: string;
}
