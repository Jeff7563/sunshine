import type { SalesBookingFormData, SalesAccessoryItem } from '../../types';

export const WAREHOUSE_OPTIONS = [
    { code: 'WH-01', name: 'โกดังเก็บของ 01' },
    { code: 'WH-02', name: 'โกดังเก็บของ 02' },
    { code: 'WH-03', name: 'โกดังเก็บของ 03' },
];

export const PRODUCT_TYPE_OPTIONS = [
    { code: '1', name: 'รถจักรยานยนต์' },
    { code: '2', name: 'รถยนต์' },
    { code: '3', name: 'รถไฟฟ้า' },
    { code: '4', name: 'สกูตเตอร์' },
];

export const VEHICLE_STATUS_OPTIONS = [
    { code: '1', name: 'พร้อมจำหน่าย' },
    { code: '2', name: 'รอนำเข้า' },
    { code: '3', name: 'จองแล้ว' },
    { code: '4', name: 'ส่งมอบแล้ว' },
];

export const VEHICLE_BRAND_OPTIONS = [
    { code: '1', name: 'Honda' },
    { code: '2', name: 'Yamaha' },
    { code: '3', name: 'Suzuki' },
    { code: '4', name: 'Kawasaki' },
];

export const VEHICLE_MODEL_OPTIONS = [
    { code: '1', name: 'CB150R' },
    { code: '2', name: 'NMAX' },
    { code: '3', name: 'Ninja 300' },
];

export const VEHICLE_STYLE_OPTIONS = [
    { code: '1', name: 'รถยึด' },
    { code: '2', name: 'รถคืน' },
    { code: '3', name: 'รถรางวัล' },
];

export const VEHICLE_SIZE_OPTIONS = [
    { code: '1', name: '300 cc' },
    { code: '2', name: '500 cc' },
    { code: '3', name: '750 cc' },
];

export const PREFIX_OPTIONS = [
    { code: '01', name: 'นาย' },
    { code: '02', name: 'นาง' },
    { code: '03', name: 'นางสาว' },
];

export interface CustomerDetail {
    firstName: string;
    lastName: string;
    address: string;
    street: string;
    subdistrict: string;
    district: string;
    province: string;
    postalCode: string;
    phone: string;
}

export const EMPTY_BOOKING_FORM: SalesBookingFormData = {
    booking_code: '',
    booking_date: new Date().toISOString().split('T')[0] ?? '',
    branch_id: 0,
    customer_id: '',
    quotation_no: '',
    credit_approval_no: '',
    prefix: '',
    first_name: '',
    last_name: '',
    booker_code: '',
    salesperson_code: '',
    tax_rate: 7,
    product_type: '',
    vehicle_model: '',
    vehicle_brand: '',
    warehouse_code: '',
    vehicle_style: '',
    brand: '',
    model: '',
    variant: '',
    color: '',
    po_no: '',
    proratePolicyNo: '',
    size: '',
    vehicle_status: '',
    vehicle_price: 0,
    vehicle_discount: 0,
    remark: '',
    accessories: [],
    invoice_no: '',
    invoice_date: '',
    refund_number: '',
    deposit_refund_date: '',
    debt_reduction_number: '',
    debt_reduction_date: '',
    total_price: 0,
    total_price_vat: 0,
    standard_price: 0,
    booking_date_succeed: '',
    sale_code: '',
    vehicle: {
        brand_name: '',
        model_name: '',
        color_name: '',
        chassis_no: '',
        year: '',
    },
    salesperson: '',
    sale_date: '',
    sale_price: 0,
    discount: 0,
    net_price: 0,
    payment_type: 'cash',
    finance_amount: 0,
};

export const EMPTY_BOOKING_ACCESSORY: Omit<SalesAccessoryItem, 'id'> = {
    code: '',
    name: '',
    is_gift: 'N',
    quantity: 1,
    unit_price: 0,
    discount: 0,
    source: 'internal',
};

export const EMPTY_CUSTOMER_DETAIL: CustomerDetail = {
    firstName: '',
    lastName: '',
    address: '',
    street: '',
    subdistrict: '',
    district: '',
    province: '',
    postalCode: '',
    phone: '',
};