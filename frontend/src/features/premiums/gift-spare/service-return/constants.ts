
export const INITIAL_FORM = {
    docNo: '',
    date: new Date().toISOString().split('T')[0],
    centerType: 'service', // ศูนย์บริการ (service) | ศูนย์สี (paint)
    paymentType: 'cash',
    vatType: 'include', // รวม VAT | แยก VAT
    branch: '',
    employee: '',
    customerCode: '',
    customerName: '',
    discountPercent: 0,
    vatRate: 7,
    salesLevel: '',
    refRequisitionNo: '', // อ้างถึงใบเบิก
    returnNo: '', // เลขที่ใบคืน
    jobNo: '', // เลขที่ Job
    licensePlate: '', // เลขทะเบียน
    returnReason: '', // สาเหตุที่คืน
    remark: '',
};

export type ServiceReturnFormType = typeof INITIAL_FORM;

export interface ServiceReturnItem {
    id: string;
    code: string;
    name: string;
    reqQty: number; // ยอดเบิก
    returnQty: number; // ยอดคืน
    net: number;
    unitPrice: number;
    discountPercent: number;
    netPrice: number;
    totalAmount: number;
}
