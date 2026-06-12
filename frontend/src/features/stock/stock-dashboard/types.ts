export type StockDocumentType = 'รับเข้าสต็อก' | 'โอนย้ายสต็อก' | 'แจ้งซ่อม/ต้นทุน' | 'เรียกคืนรถ';
export type StockStatus = 'pending' | 'completed' | 'cancelled' | 'in_progress';
export type VehicleType = 'new' | 'used';
export type VehicleCondition = 'new' | 'old';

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
  status: StockStatus;
  vehicleType: VehicleType;
  vehicleCondition: VehicleCondition;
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
  source: string; // To suppress error if FilterPanel needs it
  openForSale: string; // To suppress error if FilterPanel needs it
}
