export interface MotorcycleBase {
  id: number;
  chassis_no: string;
  engine_no?: string;
  brand: string;
  model_name: string;
  model_desc?: string;
  model?: string;
  color: string;
  type_code: string;
  engine_size: string;
  condition: 'รถใหม่' | 'มือสอง' | string;
}

export interface TransferVehicle extends MotorcycleBase {
  transfer_status?: string;
  approved_status?: 'Pending' | 'Approved' | 'Rejected';
  approved_by?: string;
  approved_date?: string;
  from_warehouse_id?: number;
  to_warehouse_id?: number;
  aging_days?: number;
}

export type TransferType = 'branch' | 'warehouse' | 'receiving' | 'approval';
export type TransferStatus = 'pending' | 'approved' | 'received' | 'completed' | 'cancelled';

export interface StockTransferItem {
  id: number;
  transfer_no: string;
  transfer_date: string;
  transfer_type: TransferType;
  status: TransferStatus;
  from_branch_id: number;
  from_warehouse_id: number;
  to_branch_id?: number;
  to_warehouse_id: number;
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
  transfer_staff_id: string;
  receiver_staff_id?: string;
  approver_id?: string;
  approved_date?: string;
  recall_no?: string;
  receive_date?: string;
  remark?: string;
  vehicles: TransferVehicle[];
  created_by: string;
  created_date: string;
  cancelled_by?: string;
  cancelled_date?: string;
}

export type TransferBranchFormData = Omit<StockTransferItem, 'id' | 'vehicles' | 'status' | 'transfer_type'> & {
  carrier_id1?: string;
  carrier_id2?: string;
};
export type TransferWarehouseFormData = Omit<StockTransferItem, 'id' | 'vehicles' | 'status' | 'transfer_type' | 'to_branch_id'>;
export interface TransferReceivingFormData {
  transfer_date: string;
  transfer_no: string;
  receive_date: string;
  dispatch_branch_id: number;
  receiving_branch_id: number;
  to_warehouse_id: number;
  sender_staff_id: string;
  receiver_staff_id: string;
  approver_id: string;
  created_by: string;
  created_date: string;
  remark?: string;
}

export type StockTransferFormData = any;
export type TransferVehicleFormData = Omit<TransferVehicle, 'id'>;

export interface VehicleEditDetailFormData extends MotorcycleBase {
  contract_no: string;
  product_group: string;
  sale_type: string;
  new_engine_no: string;
  key_no: string;
  vin_no: string;
  vehicle_registration: string;
  sale_date: string;
  grade: string;
}

export interface VehicleEditChassisFormData {
  chassis_no_old: string;
  chassis_no_new: string;
  sale_type: string;
  contract_no: string;
  customer_code: string;
  tax_invoice_no: string;
}

export interface CancellationLogEntry {
  id: number;
  created_by: string;
  ref_doc_type: string;
  ref_doc_no: string;
  void_date: string;
  void_remark: string;
}

export type { TransferApprovalItem, TransferApprovalVehicle } from '../st_stock_shared/types';
export type TransferWarehouseVehicle = TransferVehicle;
export type TransferReceivingVehicle = TransferVehicle;
export type TransferBranchVehicle = TransferVehicle;
