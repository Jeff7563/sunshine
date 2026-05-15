import type { StockTransferItem } from '../types';

export const STOCK_TRANSFER_MOCK_DATA: StockTransferItem[] = [
  {
    id: 1,
    transfer_no: 'TRF-2024-0001',
    transfer_date: '2024-05-12',
    transfer_type: 'branch',
    from_branch_id: 1,
    from_branch_name: 'สาขาเมืองเชียงใหม่',
    to_branch_id: 2,
    to_branch_name: 'สาขาหางดง',
    from_warehouse_id: 1,
    from_warehouse_name: 'คลังหลัก (CM)',
    to_warehouse_id: 3,
    to_warehouse_name: 'คลังหน้าร้าน (HD)',
    status: 'pending',
    transfer_staff_id: 'STAFF-001',
    created_by: 'สมชาย สายแว้น',
    created_date: '2024-05-12T08:00:00Z',
    vehicles: [
      {
        id: 10,
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        brand: 'Honda',
        model_name: 'Wave 110i',
        color: 'สีแดง-ดำ',
        type_code: 'MC',
        engine_size: '110',
        condition: 'รถใหม่',
        approved_status: 'Pending'
      }
    ]
  }
];
