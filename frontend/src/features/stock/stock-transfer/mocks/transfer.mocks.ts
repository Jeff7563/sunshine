import type { StockTransferItem } from '../types';

export const STOCK_TRANSFER_MOCK_DATA: StockTransferItem[] = [
  {
    id: 1,
    transfer_no: 'TRF-2024-0001',
    transfer_date: '2024-05-12',
    transfer_type: 'inter-branch',
    from_branch_id: 1,
    from_branch_name: 'สาขาเมืองเชียงใหม่',
    to_branch_id: 2,
    to_branch_name: 'สาขาหางดง',
    from_warehouse_id: 1,
    from_warehouse_name: 'คลังหลัก (CM)',
    to_warehouse_id: 3,
    to_warehouse_name: 'คลังหน้าร้าน (HD)',
    status: 'pending',
    total_vehicles: 2,
    created_by: 'สมชาย สายแว้น',
    vehicles: [
      {
        id: 10,
        vehicle_id: 'VEH-001',
        chassis_no: 'JF4SD54A234500001',
        engine_no: 'SD54E1234501',
        brand_name: 'Honda',
        model_name: 'Wave 110i',
        color_name: 'สีแดง-ดำ',
        status: 'pending'
      }
    ]
  }
];
