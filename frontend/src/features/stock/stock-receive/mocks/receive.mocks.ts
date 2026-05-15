import type { StockReceiveItem } from '../types';

export const STOCK_RECEIVE_MOCK_DATA: StockReceiveItem[] = [
  {
    id: 1,
    receive_id: 'RCV-2024-0001',
    receive_date: '2024-05-10',
    branch_id: 1,
    branch_name: 'สาขาเมืองเชียงใหม่',
    supplier_id: 'SUP-001',
    creditor_name: 'บริษัท ฮอนด้า มอเตอร์ จำกัด',
    delivery_no: 'DLV-445522',
    delivery_date: '2024-05-10',
    warehouse_id: 1,
    warehouse_name: 'คลังสินค้าหลัก',
    invoice_no: 'INV-998877',
    invoice_date: '2024-05-09',
    invoice_issuer_name: 'สมชาย ขายส่ง',
    condition: 'ใหม่',
    status: 'received',
    vehicles: [
      {
        id: 101,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        license_plate: '',
        brand: 'Honda',
        model_desc: 'Wave 110i',
        sub_model: '2024 Model',
        color: 'สีแดง-ดำ',
        type_code: 'MC',
        engine_size: 110,
        manufacture_year: 2024,
        mileage: 0,
        location: 'โซน A1',
        sale_price_vat: 45000,
        stock_status: 'พร้อมขาย',
        condition: 'ใหม่'
      }
    ]
  }
];
