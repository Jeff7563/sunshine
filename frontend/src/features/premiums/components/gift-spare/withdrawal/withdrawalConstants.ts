// Mock contract data for Premiums Withdrawal
// Maps contract numbers to the freebies (gift items) associated with the purchase.

export interface ContractMock {
  contractNo: string;
  freebies: { code: string; name: string; qty: number }[];
}

export const MOCK_CONTRACTS: ContractMock[] = [
  {
    contractNo: 'CN-2604-1001',
    freebies: [
      { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', qty: 1 },
      { code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 },
    ],
  },
  {
    contractNo: 'CN-2604-1002',
    freebies: [{ code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 }],
  },
  // Additional contracts can be added here
];
