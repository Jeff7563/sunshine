export interface InventoryBalanceItem {
  id: number | string;
  date: string;
  operator: string;
  action: string;
  target: string;
  details: string;
  location: string;
  amount: number;
  daysIdle: number;
}

export interface MovementRecord {
  id: number | string;
  date: string;
  operator: string;
  action: string;
  target: string;
  details: string;
  location: string;
  amount: number;
  lastActive?: string;
  daysIdle?: number;
}

export interface ReceivingRecord {
  id: number | string;
  date: string;
  operator: string;
  action: string;
  target: string;
  details: string;
  location: string;
  amount: number;
}

export interface AuditRecord {
  id: number | string;
  date: string;
  operator: string;
  action: string;
  target: string;
  details: string;
  location: string;
  amount?: number;
}
