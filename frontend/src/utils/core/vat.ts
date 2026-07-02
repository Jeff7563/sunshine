export const VAT_RATE = 0.07;

export interface VatBreakdown {
  goodsValue: number;
  vatAmount: number;
  grandTotal: number;
}

/**
 * ถ้า includeVat = true  → ราคาที่ป้อนรวม VAT แล้ว ให้ถอด VAT ออก
 * ถ้า includeVat = false → ราคาที่ป้อนยังไม่รวม VAT ให้บวก VAT เข้าไป
 */
export function calcVat(unitPrice: number, quantity: number, includeVat: boolean): VatBreakdown {
  const subtotal = unitPrice * quantity;

  if (includeVat) {
    const goodsValue = subtotal / (1 + VAT_RATE);
    const vatAmount = subtotal - goodsValue;
    return {
      goodsValue: round2(goodsValue),
      vatAmount: round2(vatAmount),
      grandTotal: round2(subtotal),
    };
  } else {
    const vatAmount = subtotal * VAT_RATE;
    const grandTotal = subtotal + vatAmount;
    return {
      goodsValue: round2(subtotal),
      vatAmount: round2(vatAmount),
      grandTotal: round2(grandTotal),
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
