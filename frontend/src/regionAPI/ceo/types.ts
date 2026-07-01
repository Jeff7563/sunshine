export interface CeoKpi {
  key: string;
  label: string;
  value: number;
  unit: string;
  changePct: number;
}

export interface CeoSalesTrendPoint {
  month: string;
  sales: number;
  target: number;
}

export interface CeoBranchRank {
  rank: number;
  branch_name: string;
  sales: number;
  achievementPct: number;
}

export interface CeoEmployeeRank {
  rank: number;
  employee_name: string;
  branch_name: string;
  sales: number;
  deals: number;
}

export interface CeoTopProduct {
  rank: number;
  product_name: string;
  qty: number;
  sales: number;
}

export interface CeoTopCustomer {
  rank: number;
  customer_name: string;
  orders: number;
  sales: number;
}
