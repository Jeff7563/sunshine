export interface InventoryBalanceItem {
  sku: string;
  name: string;
  loc: string;
  onh: number;
  allo: number;
  avail: number;
  unit: string;
}

export interface MovementRecord {
  date: string;
  doc: string;
  type: string;
  desc: string;
  in: number;
  out: number;
  balance: number;
  user: string;
}

export interface ReceivingRecord {
  id: number | string;
  date: string;
  inv: string;
  vendor: string;
  type: string;
  count: number;
  total: number;
  status: string;
}

export interface AuditRecord {
  id: number | string;
  date: string;
  operator: string;
  action: 'add' | 'edit' | 'delete' | 'transfer' | 'sale';
  target: string;
  details: string;
  location: string;
  amount?: number;
  lastActive?: string;
  daysIdle?: number;
}
