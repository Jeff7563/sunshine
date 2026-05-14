import type { VendorCompany } from '../types';

export const VENDOR_COMPANY_MOCK_DATA: VendorCompany[] = [
  {
    id: 1,
    vendor_id: 1,
    vendor_name: 'บริษัท ตัวอย่าง ซัพพลาย จำกัด',
    address: '123 ถนนสุขุมวิท กรุงเทพมหานคร 10110',
    phone_no: '02-111-2222',
    email: 'info@example-supply.co.th',
    credit_term_days: 30,
    vendor_type: 'goods',
    account_code: 'AP-001',
    customer_ref_id: 'CUST-REF-001',
    tax_id: '1234567890123',
    org_type: 'head-office',
    branch_no: '',
    default_payment_method: 'transfer',
    remark: '',
    is_active: true,
  },
];
