import type { ReceiveVehicleItem, StockReceiveFormData } from '@/regionAPI/st/st_stock_receive/types';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

export type ImportPreviewItem = ReceiveVehicleItem & { importError?: string };

export interface ImportValidationContext {
  formData: StockReceiveFormData;
  vehicleList: ReceiveVehicleItem[];
  masterVehicles: { chassis_no: string; engine_no?: string; contract_no?: string; receive_id?: string }[];
  allItems: StockReceiveItem[];
  defaultLocation?: string;
}

export const applyBillContextToImportItem = (
  item: ReceiveVehicleItem,
  formData: StockReceiveFormData,
  defaultLocation: string,
): ReceiveVehicleItem => {
  const deliveryNo = (formData.delivery_no || '').trim();
  const taxNo = formData.is_separate_invoice
    ? (formData.invoice_no || '').trim()
    : deliveryNo;
  const taxDate = formData.is_separate_invoice
    ? formData.invoice_date || ''
    : formData.delivery_date || '';

  return {
    ...item,
    receive_id: formData.receive_id || item.receive_id,
    receive_date: formData.receive_date || item.receive_date,
    location: defaultLocation || item.location || '',
    source_from: formData.source_from || item.source_from,
    vehicle_source: formData.vehicle_source || item.vehicle_source,
    receive_condition: formData.incoming_condition || item.receive_condition,
    current_status: formData.outgoing_grade || item.current_status,
    invoice_no: deliveryNo || item.invoice_no,
    invoice_date: formData.delivery_date || item.invoice_date,
    invoice_issuer_name: formData.invoice_issuer_name || item.invoice_issuer_name,
    tax_invoice_no: item.tax_invoice_no || taxNo,
    tax_invoice_date: item.tax_invoice_date || taxDate,
    condition: formData.condition || item.condition,
  };
};

export const validateImportItem = (
  item: ReceiveVehicleItem,
  ctx: ImportValidationContext,
  siblingItems: ReceiveVehicleItem[],
): string => {
  const chassis = (item.chassis_no || '').trim().toUpperCase();
  if (!chassis) return 'ไม่มีเลขตัวถัง';

  const dupInList = ctx.vehicleList.some((v) => v.chassis_no.toUpperCase() === chassis);
  if (dupInList) return 'เลขตัวถังซ้ำกับในรายการที่คีย์อยู่';

  const dupInBatch = siblingItems.filter((v) => v.id !== item.id && v.chassis_no.toUpperCase() === chassis);
  if (dupInBatch.length > 0) return 'เลขตัวถังซ้ำกับในไฟล์นำเข้า';

  const masterDup = ctx.masterVehicles.find((mv) => mv.chassis_no.toUpperCase() === chassis);
  const assocBill = masterDup ? ctx.allItems.find((i) => i.receive_id === masterDup.receive_id) : null;
  const isBillCancelled = assocBill && assocBill.status === 'cancelled';
  const isMasterUnsold = masterDup && !masterDup.contract_no && !isBillCancelled;
  if (isMasterUnsold) return 'เลขตัวถังซ้ำกับในสต็อกปัจจุบัน (ยังไม่ขาย)';

  return '';
};

export const buildImportPreviewItems = (
  importedItems: ReceiveVehicleItem[],
  ctx: ImportValidationContext,
): ImportPreviewItem[] => {
  const defaultLocation = ctx.defaultLocation || '';
  const withContext = importedItems.map((item, idx) =>
    applyBillContextToImportItem(
      { ...item, id: item.id || Date.now() + idx },
      ctx.formData,
      defaultLocation,
    ),
  );

  return withContext.map((item) => ({
    ...item,
    importError: validateImportItem(item, ctx, withContext),
  }));
};

export const revalidatePreviewItems = (
  items: ImportPreviewItem[],
  ctx: ImportValidationContext,
): ImportPreviewItem[] =>
  items.map((item) => ({
    ...item,
    importError: validateImportItem(item, ctx, items),
  }));
