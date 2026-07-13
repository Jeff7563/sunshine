import type { StockReceiveItem, InvoiceVehicle } from '../types';

/** เช็คว่าเลขที่ใบกำกับซ้ำกับใบรับสินค้าอื่น (ไม่นับใบที่กำลังแก้อยู่) */
export function isInvoiceNoDuplicate(
  items: StockReceiveItem[],
  invoiceNo: string,
  excludeReceiveId?: string,
): boolean {
  if (!invoiceNo.trim()) return false;
  const target = invoiceNo.trim().toUpperCase();
  return items.some(
    (item) =>
      item.receive_id !== excludeReceiveId &&
      (item.invoice_no?.toUpperCase() === target ||
        item.vehicles.some((v) => (v.invoice_no || v.tax_invoice_no)?.toUpperCase() === target)),
  );
}

interface BatchInvoiceForm {
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
}

/** ใส่เลขที่/วันที่/ผู้ออกใบกำกับให้รถทุกคัน (onlySelected=false) หรือเฉพาะที่เลือกไว้ (onlySelected=true), ข้ามคันที่ขายแล้วเสมอ */
export function applyBatchInvoiceNo(
  vehicles: InvoiceVehicle[],
  batchForm: BatchInvoiceForm,
  { onlySelected, isDuplicate }: { onlySelected: boolean; isDuplicate: boolean },
): InvoiceVehicle[] {
  const newInvoiceNo = batchForm.invoice_no.trim();

  return vehicles.map((v) => {
    if (v.isSold) return v;
    if (onlySelected && !v.selected) return v;

    const finalInvoiceNo = newInvoiceNo || v.invoice_no;
    const errorMsg =
      finalInvoiceNo.toUpperCase() === newInvoiceNo.toUpperCase() && isDuplicate
        ? 'เลขที่ใบกำกับนี้ใช้แล้ว'
        : undefined;

    return {
      ...v,
      invoice_no: finalInvoiceNo,
      invoice_date: batchForm.invoice_date || v.invoice_date,
      invoice_issuer_name: batchForm.invoice_issuer_name || v.invoice_issuer_name,
      error: errorMsg,
    };
  });
}
