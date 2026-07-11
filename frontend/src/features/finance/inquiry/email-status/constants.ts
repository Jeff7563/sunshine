export const formatMoney = (value: number): string =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MOCK_BRANCH_LOOKUP = [
  { code: '11', name: '11 สำนักงานใหญ่' },
  { code: '12', name: '12 เต่างอย' },
  { code: '13', name: '13 สาขาเหนือ' },
];

export const MOCK_MACHINE_LOOKUP = [
  { code: 'CSH-001', name: 'เครื่องเก็บเงิน 1' },
  { code: 'CSH-002', name: 'เครื่องเก็บเงิน 2' },
  { code: 'CSH-003', name: 'เครื่องเก็บเงิน 3' },
];
