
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
    campaignCode: '',
    refRequisitionNo: '', // อ้างใบขอเบิก
    requisitionNo: '', // เลขที่ใบเบิก
    jobNo: '', // เบิกเข้า Job
    licensePlate: '', // เลขทะเบียน
    remark: '',
    discountItemBaht: false,
};

export type PickingSlipFormType = typeof INITIAL_FORM;

export interface PickingSlipItem {
    id: string;
    code: string;
    name: string;
    orderQty: number;
    receiveQty: number;
    net: number;
    bo: string;
    free: string;
    price: number;
    total: number;
    stock: number;
}
