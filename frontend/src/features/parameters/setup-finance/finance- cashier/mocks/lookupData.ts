import type { BranchLookup } from '../types';

export const BRANCH_LOOKUP_DATA: BranchLookup[] = [
  { branch_id: '1', branch_code: 'HQ001', branch_name: 'สำนักงานใหญ่', branch_location: 'กรุงเทพฯ' },
  { branch_id: '2', branch_code: 'CN001', branch_name: 'สาขาเซ็นทรัลเวิลด์', branch_location: 'กรุงเทพฯ' },
  { branch_id: '3', branch_code: 'CN002', branch_name: 'สาขาเซ็นทรัลพลาซา', branch_location: 'กรุงเทพฯ' },
  { branch_id: '4', branch_code: 'SP001', branch_name: 'สาขาฟอร์จูนทาวน์', branch_location: 'กรุงเทพฯ' },
  { branch_id: '5', branch_code: 'MB001', branch_name: 'สาขาเมกาบางนา', branch_location: 'สมุทรปราการ' },
  { branch_id: '6', branch_code: 'RCH001', branch_name: 'สาขาราชพฤกษ์', branch_location: 'นนทบุรี' },
  { branch_id: '7', branch_code: 'FM001', branch_name: 'สาขาฟิวเจอร์พาร์ครังสิต', branch_location: 'ปทุมธานี' },
  { branch_id: '8', branch_code: 'CP001', branch_name: 'สาขาเซ็นทรัลชิดลม', branch_location: 'กรุงเทพฯ' },
];

export const CASHIER_REGISTER_MOCK_DATA = [
  {
    cashier_register_id: 1,
    branch_id: '1',
    branch_name: 'สำนักงานใหญ่',
    register_id: 'REG001',
    register_name: 'แคชเชียร์ชั้น 1 - เคาน์เตอร์หลัก',
    details: 'เคาน์เตอร์รับเงินหลักชั้น 1',
    is_active: true,
  },
  {
    cashier_register_id: 2,
    branch_id: '1',
    branch_name: 'สำนักงานใหญ่',
    register_id: 'REG002',
    register_name: 'แคชเชียร์ชั้น 2 - เคาน์เตอร์รอง',
    details: 'เคาน์เตอร์รับเงินรองชั้น 2',
    is_active: true,
  },
  {
    cashier_register_id: 3,
    branch_id: '2',
    branch_name: 'สาขาเซ็นทรัลเวิลด์',
    register_id: 'CW001',
    register_name: 'แคชเชียร์โซน A',
    details: 'เคาน์เตอร์รับเงินโซน A',
    is_active: true,
  },
  {
    cashier_register_id: 4,
    branch_id: '2',
    branch_name: 'สาขาเซ็นทรัลเวิลด์',
    register_id: 'CW002',
    register_name: 'แคชเชียร์โซน B',
    details: 'เคาน์เตอร์รับเงินโซน B',
    is_active: false,
  },
  {
    cashier_register_id: 5,
    branch_id: '3',
    branch_name: 'สาขาเซ็นทรัลพลาซา',
    register_id: 'CP001',
    register_name: 'แคชเชียร์หลัก',
    details: 'เคาน์เตอร์รับเงินหลักสาขา',
    is_active: true,
  },
];