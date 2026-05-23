// Utility functions for MRR calculations and formatting

import { MrrData } from './mrr_types';

export const calcTotalCost = (d: MrrData) =>
    d.cost_vehicle + d.cost_vehicle_operation + d.cost_discount +
    d.cost_sales_commission + d.cost_accessories + d.cost_debt_collection +
    d.cost_registration + d.cost_other_operation + d.cost_repair +
    d.cost_external_person + d.other_expenses;

export const calcTotalIncome = (d: MrrData) =>
    d.income_vehicle_sale + d.income_periodic_interest + d.income_interest_adjustment +
    d.income_debt_collection + d.income_registration + d.income_insurance_commission +
    d.income_prb_commission + d.income_parent_company_promotion + d.other_income;

export const fmt = (n: number) =>
    n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Mock data - replace with API fetch
export const UI_DB: MrrData = {
    cost_vehicle: 150000,
    cost_vehicle_operation: 25000,
    cost_discount: 10000,
    cost_sales_commission: 8000,
    cost_accessories: 5000,
    cost_debt_collection: 3000,
    cost_registration: 2000,
    cost_other_operation: 4000,
    cost_repair: 6000,
    cost_external_person: 2000,
    other_expenses: 1000,
    income_vehicle_sale: 200000,
    income_periodic_interest: 45000,
    income_interest_adjustment: 5000,
    income_debt_collection: 8000,
    income_registration: 3000,
    income_insurance_commission: 4000,
    income_prb_commission: 2000,
    income_parent_company_promotion: 1000,
    other_income: 2000,
};
