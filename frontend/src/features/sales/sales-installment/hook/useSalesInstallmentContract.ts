import { useState } from 'react';
import type {
  SalesInstallmentContractFormData,
  SalesInstallmentContractItem,
  SalesAccessoryItem,
} from '../type';

let nextId = 1;

const computeGrandTotal = (data: SalesInstallmentContractFormData): number => {
  const accTotal = data.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  return data.vehicle_price - data.vehicle_discount + accTotal;
};
const MOCK_ITEMS: SalesInstallmentContractItem[] = [
  {
    id: nextId++,
    status: 'pending',
    grand_total: 58500,
    contract_no: 'IC-2026-0001',
    contract_date: '2026-01-15',
    branch_id: 1,
    booking_no: 'BK-2026-0001',
    quotation_no: 'QT-2026-0001',
    credit_approval_no: 'CA-2026-0001',
    customer_id: 'CUST-001',
    prefix: 'นาย',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    id_card_no: '1234567890123',
    phone: '081-234-5678',
    address: '123/4 ซอยลาดพร้าว 87',
    salesperson_code: 'SP-001',
    finance_staff_code: 'FS-001',
    finance_company: 'AEON',
    lease_term_months: 36,
    monthly_installment: 1500,
    down_payment: 10000,
    interest_rate: 5.5,
    tax_rate: 7,
    product_type: 'รถจักรยานยนต์',
    brand: 'Honda',
    model: 'Wave 125',
    variant: '',
    color: 'แดง',
    size: '125cc',
    chassis_no: 'HONDA-2026-001',
    engine_no: 'ENG-2026-001',
    vehicle_status: 'พร้อมจำหน่าย',
    vehicle_price: 58500,
    vehicle_discount: 0,
    delivery_date: '2026-01-20',
    actual_delivery_date: '',
    accessories: [],
    remark: '',
    vatType: 'exclusive',
    printAddress: '1',
    license_plate: 'กข 1234',
    payment_method: 'เงินสด',
    warehouse_code: 'WH-01',
    chassisNo: 'HONDA-2026-001',
    down_payment_receipt: 'RC-001',
    down_payment_receipt_date: '2026-01-15',
    first_monthly_payment: 1500,
    last_monthly_payment: 1500,
    next_monthly_payment: 1500,
    interest_amount: 9720,
    first_payment_date: '2026-02-15',
    last_payment_date: '2029-01-15',
    delivery_order_no: 'DO-001',
    delivery_order_date: '2026-01-20',
    salesperson_name: 'วิชัย รักงาน',
    sales_district: 'กรุงเทพฯ เหนือ',
    sales_region: 'ภาคกลาง',
    late_payment_grace_period: 7,
    late_payment_penalty_rate: 1.5,
    effective_interest_rate: 5.5,
    sales_commission: 2000,
    sales_activity_code: 'ACT-001',
    sales_activity_name: 'งานมอเตอร์โชว์',
    referrer_name: '',
    interest_calculation_method: 'mrr_rate',
    discount_calculation_method: 'interest_discount',
    external_referrer_commission: 0,
    other_expenses: 0,
    remarks: '',
    paymentItems: [
      { id: 1, paidBy: 'เงินดาวน์', label: 'ดาวน์หน้าร้าน', hasTax: false, amount: 10000, discount: 0 },
    ],
  },
  {
    id: nextId++,
    status: 'completed',
    grand_total: 75000,
    contract_no: 'IC-2026-0002',
    contract_date: '2026-02-01',
    branch_id: 1,
    booking_no: 'BK-2026-0002',
    quotation_no: 'QT-2026-0002',
    credit_approval_no: 'CA-2026-0002',
    customer_id: 'CUST-002',
    prefix: 'นางสาว',
    first_name: 'สุดา',
    last_name: 'มีสุข',
    id_card_no: '9876543210123',
    phone: '089-876-5432',
    address: '456/7 ถนนสุขุมวิท',
    salesperson_code: 'SP-002',
    finance_staff_code: 'FS-001',
    finance_company: 'KBANK',
    lease_term_months: 48,
    monthly_installment: 1800,
    down_payment: 15000,
    interest_rate: 4.9,
    tax_rate: 7,
    product_type: 'รถจักรยานยนต์',
    brand: 'Yamaha',
    model: 'NMAX',
    variant: '',
    color: 'น้ำเงิน',
    size: '155cc',
    chassis_no: 'YAMAHA-2026-001',
    engine_no: 'ENG-2026-002',
    vehicle_status: 'ส่งมอบแล้ว',
    vehicle_price: 75000,
    vehicle_discount: 0,
    delivery_date: '2026-02-05',
    actual_delivery_date: '2026-02-05',
    accessories: [
      { id: 1, code: 'ACC-001', name: 'กระจกข้าง', is_gift: 'N', quantity: 1, unit_price: 500, discount: 0, source: 'internal' },
    ],
    remark: '',
    vatType: 'exclusive',
    printAddress: '1',
    license_plate: 'คง 5678',
    payment_method: 'ไฟแนนซ์',
    warehouse_code: 'WH-01',
    chassisNo: 'YAMAHA-2026-001',
    down_payment_receipt: 'RC-002',
    down_payment_receipt_date: '2026-02-01',
    first_monthly_payment: 1800,
    last_monthly_payment: 1800,
    next_monthly_payment: 0,
    interest_amount: 14700,
    first_payment_date: '2026-03-01',
    last_payment_date: '2030-02-01',
    delivery_order_no: 'DO-002',
    delivery_order_date: '2026-02-05',
    salesperson_name: 'มานี รักดี',
    sales_district: 'กรุงเทพฯ ใต้',
    sales_region: 'ภาคกลาง',
    late_payment_grace_period: 7,
    late_payment_penalty_rate: 1.5,
    effective_interest_rate: 4.9,
    sales_commission: 2500,
    sales_activity_code: 'ACT-002',
    sales_activity_name: 'โปรโมชั่นปีใหม่',
    referrer_name: 'สมศักดิ์ แนะนำดี',
    interest_calculation_method: 'mrr_rateฟ',
    discount_calculation_method: 'interest_discount',
    external_referrer_commission: 500,
    other_expenses: 0,
    remarks: 'ลูกค้า VIP',
    paymentItems: [
      { id: 1, paidBy: 'เงินดาวน์', label: 'ดาวน์หน้าร้าน', hasTax: false, amount: 15000, discount: 0 },
      { id: 2, paidBy: 'ค่าจดทะเบียน', label: 'ค่าโอนทะเบียน', hasTax: false, amount: 1500, discount: 0 },
    ],
  },
];


export const useSalesInstallmentContract = () => {
  const [items, setItems] = useState<SalesInstallmentContractItem[]>(MOCK_ITEMS);

  const addItem = (data: SalesInstallmentContractFormData) => {
    const grand_total = computeGrandTotal(data);
    setItems((prev) => [
      ...prev,
      {
        ...data,
        id: nextId++,
        status: 'pending',
        grand_total,
      },
    ]);
  };

  const updateItem = (id: number, data: SalesInstallmentContractFormData) => {
    const grand_total = computeGrandTotal(data);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...data, grand_total } : item,
      ),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'completed' } : item,
      ),
    );
  };

  return { items, addItem, updateItem, deleteItem, completeItem };
};