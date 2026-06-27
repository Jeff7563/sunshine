
export const INITIAL_FORM = {
    docNo: '',
    date: new Date().toISOString().split('T')[0],
    centerType: 'service' as 'service' | 'paint',
    paymentType: 'cash' as 'cash' | 'debt',
    vatType: 'inc' as 'inc' | 'ex',
    branch: '',
    branchName: '',
    branchId: null as number | null,
    employeeCode: '',
    employeeName: '',
    customerCode: '',
    customerName: '',
    discountPercent: 0,
    vatRate: 7,
    salesLevel: '',
    refRequisitionNo: '',
    returnNo: '',
    jobNo: '',
    licensePlate: '',
    returnReason: '',
    remark: '',
};

export type ServiceReturnFormType = typeof INITIAL_FORM;

export interface ServiceReturnItem {
    id: string;
    code: string;
    name: string;
    stock: number;
    reqQty: number;
    returnQty: number;
    net: number;
    unitPrice: number;
    discountPercent: number;
    netPrice: number;
    totalAmount: number;
}
