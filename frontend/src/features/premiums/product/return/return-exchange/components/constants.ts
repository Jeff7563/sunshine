export const INITIAL_FORM = {
    branch: 'RT',
    requisitionStaff: 'SP137',
    customerId: '',
    customerName: '',
    returnDate: new Date().toISOString().split('T')[0],
    returnNo: '',
    refRequisitionNo: '',
    discountPercent: 0,
    salesLevel: 'ปกติ',
    vatRate: 7.00,
    returnReason: '',
    vatType: 'exclude', // 'include' or 'exclude'
    remark: ''
};

export const SALES_LEVELS = [
    { value: 'ปกติ', label: 'ราคาปกติ' },
    { value: 'พิเศษ', label: 'ราคาพิเศษ' },
    { value: 'ส่ง', label: 'ราคาส่ง' },
];

export const RETURN_REASONS = [
    { value: 'สินค้าชำรุด', label: 'สินค้าชำรุด' },
    { value: 'ส่งสินค้าผิด', label: 'ส่งสินค้าผิด' },
    { value: 'ลูกค้าเปลี่ยนใจ', label: 'ลูกค้าเปลี่ยนใจ' },
    { value: 'อื่นๆ', label: 'อื่นๆ' },
];
