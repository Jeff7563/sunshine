
export const contracts: any[] = [];
export const defaultForm = {
    branch: '',
    contractNo: '',
    chassisNo: '',
    customerName: '',
    month: '',
    year: '',
    purchaseCost: 0,
    financingCost: 0,
    giftCost: 0,
    serviceCost: 0,
    otherCost: 0,
    revenueSale: 0,
    revenueInterest: 0,
    revenuePenalty: 0,
    revenueCollection: 0,
    revenueRegistration: 0,
    revenueInsurance: 0,
    revenuePromotion: 0,
    revenueOther: 0,
};
export type MonthlyIncomeForm = typeof defaultForm;
