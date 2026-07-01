export type VehicleType = 'new' | 'used';
export type VehicleCondition = 'new' | 'old';
export type SalesSource = string;
export type SalesStatus = 'active' | 'cancelled' | 'pending' | 'approved' | 'rejected';

export interface SalesDashboardCase {
  id: number;
  contractNo: string;
  invoiceNo: string;
  documentType: string;
  date: string;
  branch: string;
  customerName: string;
  vehicleType: VehicleType;
  vehicleCondition: VehicleCondition;
  openForSale: boolean;
  source: SalesSource;
  status: SalesStatus;
}

export interface NumericFilterValue {
  operator: 'gt' | 'lt' | 'eq';
  value: number;
}

export interface SalesDashboardFilters {
  searchTerm: string;
  dateFrom: string;
  dateTo: string;
  branch: string;
  documentType: string;
  vehicleType: VehicleType | 'all';
  vehicleCondition: VehicleCondition | 'all';
  source: SalesSource | 'all';
  status: SalesStatus | 'all';
  openForSale: 'all' | 'opened' | 'not-opened';
  numericFilters?: Record<string, NumericFilterValue>;
}
