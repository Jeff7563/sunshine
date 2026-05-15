/**
 * ข้อมูลจำลองและ Interface สำหรับหน้าบันทึกต้นทุนสินค้ารับเข้า
 */

export interface ReceivedCostFormState {
    branch: string;
    employee: string;
    warehouse: string;
    invoiceNo: string;
    discountPercent: number;
    vendorCode: string;
    poNo: string;
    warehouseCode: string;
    deliveryNo: string;
    creditDays: number;
    receiveDate: string;
    company: string;
    remark: string;
    paymentType: 'cash' | 'credit';
    vatType: 'include' | 'exclude';
}

export const INITIAL_FORM_STATE: ReceivedCostFormState = {
    branch: 'RT',
    employee: 'SP137',
    warehouse: 'คลังหน้าร้าน (Main)',
    invoiceNo: '',
    discountPercent: 0,
    vendorCode: '',
    poNo: '',
    warehouseCode: 'RT',
    deliveryNo: '',
    creditDays: 0,
    receiveDate: '2026-05-12',
    company: '-',
    remark: '',
    paymentType: 'credit',
    vatType: 'exclude'
};
