import type { StockCostItem } from '../types';

export const STOCK_COST_MOCK_DATA: StockCostItem[] = [
  {
    id: 1,
    cost_code: 'CST-2024-0001',
    record_date: '2024-05-12',
    receive_ref_no: 'RCV-2024-0001',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    supplier_id: 'SUP-001',
    creditor_name: 'บริษัท ฮอนด้า มอเตอร์ จำกัด',
    status: 'recorded',
    receiver_id: 'STAFF-001',
    delivery_no: 'DLV-123',
    delivery_date: '2024-05-12',
    payment_type: 1,
    credit_days: 0,
    due_date: '2024-05-12',
    tax_invoice_no: 'TAX-001',
    tax_invoice_date: '2024-05-12',
    tax_received_date: '2024-05-12',
    amount_before_tax: 42056.07,
    vat_rate: 7,
    vat_amount: 2943.93,
    total_amount_inc_tax: 45000,
    note: '',
    vehicles: [
      {
        id: 1,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        brand: 'Honda',
        model_desc: 'Wave 110i',
        variant: 'Standard',
        product_type: 'MC',
        color: 'สีแดง-ดำ',
        cc: 110,
        quantity: 1,
        cost_price: 42056.07,
        sell_price_vat: 45000
      }
    ]
  }
];
