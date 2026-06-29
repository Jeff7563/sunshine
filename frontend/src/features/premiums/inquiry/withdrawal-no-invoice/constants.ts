const today = new Date().toISOString().split('T')[0] ?? '';
const yearStart = `${new Date().getFullYear()}-01-01`;

export interface WithdrawalNoInvoiceFilter {
    branchCode: string;
    branchName: string;
    fromDate: string;
    toDate: string;
    sortByJob: boolean;
}

export interface WithdrawalNoInvoiceRecord {
    id: number;
    docNo: string;
    date: string;
    branchCode: string;
    customerCode: string;
    customerFirstName: string;
    customerLastName: string;
    amount: number;
    taxAmount: number;
    total: number;
    jobNo: string;
    status: string;
}

export const INITIAL_FILTER: WithdrawalNoInvoiceFilter = {
    branchCode: '',
    branchName: '',
    fromDate: yearStart,
    toDate: today,
    sortByJob: false,
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];
export const WITHDRAWAL_NO_INVOICE_RECORDS: WithdrawalNoInvoiceRecord[] = [];

export const EDIT_STATUS_HINT = 'Double Click แก้ไขสถานะใบยืมสินค้า';

export const formatAmount = (value: number) =>
    value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
