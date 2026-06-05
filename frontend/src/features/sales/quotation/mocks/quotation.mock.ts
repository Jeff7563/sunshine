export interface QuotationItem {
  id: number;
  quotation_code: string;
  quotation_date: string;
  branch_name: string;
  salesperson_name: string;
  
  customer_code: string;
  customer_name: string;
  customer_address: string;
  tax_id: string;

  product_type: 'vehicle' | 'part';
  brand: string;
  model: string;
  type: string;
  color: string;
  size: string;
  condition: string;
  
  quantity: number;
  unit_price: number;
  total_price: number;
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  
  status: 'draft' | 'issued' | 'approved' | 'rejected' | 'cancelled';
}

export const mockQuotations: QuotationItem[] = [
  {
    id: 1,
    quotation_code: 'QT-2026-06-0001',
    quotation_date: '2026-06-05',
    branch_name: 'สาขาสำนักงานใหญ่',
    salesperson_name: 'สมเกียรติ ขายดี',
    
    customer_code: 'CUS-26001',
    customer_name: 'นาย สมชาย ใจดี',
    customer_address: '123/45 ถ.สุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110',
    tax_id: '1102000300400',

    product_type: 'vehicle',
    brand: 'HONDA',
    model: 'WAVE 110i',
    type: 'ออโตเมติก',
    color: 'แดง-ดำ',
    size: '110CC',
    condition: 'ใหม่',
    
    quantity: 1,
    unit_price: 45000,
    total_price: 45000,
    goods_value: 42056.07,
    vat_amount: 2943.93,
    grand_total: 45000,
    
    status: 'issued',
  },
  {
    id: 2,
    quotation_code: 'QT-2026-06-0002',
    quotation_date: '2026-06-05',
    branch_name: 'สาขาเชียงใหม่',
    salesperson_name: 'มานี มานะ',
    
    customer_code: 'CUS-26002',
    customer_name: 'บริษัท ทวีทรัพย์ จำกัด',
    customer_address: '99 หมู่ 1 ต.ช้างเผือก อ.เมือง จ.เชียงใหม่ 50300',
    tax_id: '0505566000123',

    product_type: 'part',
    brand: 'YAMAHA',
    model: 'FINO',
    type: 'อะไหล่แต่ง',
    color: '-',
    size: '-',
    condition: 'ใหม่',
    
    quantity: 10,
    unit_price: 1500,
    total_price: 15000,
    goods_value: 14018.69,
    vat_amount: 981.31,
    grand_total: 15000,
    
    status: 'draft',
  }
];
