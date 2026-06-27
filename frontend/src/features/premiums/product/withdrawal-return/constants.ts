export interface WithdrawalReturnItem {
    id: number;
    equipmentCode: string;
    equipmentName: string;
    isGiveaway: 'Y' | 'N';
    withdrawQty: number;
    returnQty: number;
}

export interface WithdrawalReturnForm {
    branchCode: string;
    branchName: string;
    returnDate: string;
    returnNo: string;
    employeeCode: string;
    employeeName: string;
    refWithdrawalNo: string;
    contractNo: string;
    saleDate: string;
    customerCode: string;
    customerName: string;
    returnReason: string;
    recordedBy: string;
    recordedAt: string;
}

export interface WithdrawalReturnRecord extends WithdrawalReturnForm {
    id: number;
    items: WithdrawalReturnItem[];
    status: string;
}

export const toIsoDate = (date: Date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const INITIAL_FORM: WithdrawalReturnForm = {
    branchCode: '',
    branchName: '',
    returnDate: toIsoDate(),
    returnNo: '',
    employeeCode: '',
    employeeName: '',
    refWithdrawalNo: '',
    contractNo: '',
    saleDate: '',
    customerCode: '',
    customerName: '',
    returnReason: '',
    recordedBy: '',
    recordedAt: '',
};
