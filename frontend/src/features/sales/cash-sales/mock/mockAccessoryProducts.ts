export interface MockAccessoryProduct {
  code: string;
  name: string;
  priceLevel1: number;
  isLargeItem?: boolean;
}

export const MOCK_ACCESSORY_PRODUCTS: MockAccessoryProduct[] = [
  { code: 'ACC-001', name: 'หมวกกันน็อค', priceLevel1: 890 },
  { code: 'ACC-002', name: 'ผ้าคลุมรถ', priceLevel1: 450 },
  { code: 'ACC-003', name: 'กล่องเก็บของ', priceLevel1: 320 },
  { code: 'ACC-004', name: 'เสื้อกันฝน', priceLevel1: 280 },
  { code: 'ACC-005', name: 'ถุงมือขับขี่', priceLevel1: 150 },
  { code: 'ACC-L01', name: 'กล่องท้ายรถ (ชิ้นใหญ่)', priceLevel1: 3500, isLargeItem: true },
  { code: 'ACC-L02', name: 'ที่นั่งเสริม (ชิ้นใหญ่)', priceLevel1: 2800, isLargeItem: true },
];
