export const CONTRACT_STATUS_LOOKUP_DATA: Record<string, unknown>[] = [
  {
    id: 1,
    code: 'STS001',
    description: 'ปกติ',
    payment_notification: 'notify',
    is_active: true,
  },
  {
    id: 2,
    code: 'STS002',
    description: 'ชำระเงินแล้ว',
    payment_notification: 'do_not_notify',
    is_active: true,
  },
  {
    id: 3,
    code: 'STS003',
    description: 'ค้างชำระ',
    payment_notification: 'notify',
    is_active: true,
  },
  {
    id: 4,
    code: 'STS004',
    description: 'ยกเลิกสัญญา',
    payment_notification: 'do_not_notify',
    is_active: false,
  },
];
