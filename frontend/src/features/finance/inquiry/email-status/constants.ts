export const formatMoney = (value: number): string =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_BRANCH_LOOKUP = [];

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ข้อมูลปลอมให้เข้าใจผิดว่าเป็นของจริง
export const MOCK_MACHINE_LOOKUP = [];
