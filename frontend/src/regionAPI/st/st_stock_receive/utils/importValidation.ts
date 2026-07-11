// ============================================================================
// importValidation.ts
// ----------------------------------------------------------------------------
// ไฟล์นี้ทำหน้าที่ "ตรวจสอบข้อมูลรถที่นำเข้าจากไฟล์ Excel / CSV" ในหน้า /stock/receive
//
// ขอบเขต: ตรวจเฉพาะ "เลขตัวถัง" (ว่าง / ซ้ำ) เป็นการเช็คเบื้องต้นฝั่ง frontend
// เพื่อให้ผู้ใช้เห็นปัญหาเร็ว ๆ ก่อนบันทึก
//
// หมายเหตุสำคัญ: การตรวจว่า ยี่ห้อ/รุ่น/สี มีอยู่จริงในระบบหรือไม่ เป็นหน้าที่ของ
// backend (ตอน POST /receive) ซึ่งเช็คด้วย id จริงในฐานข้อมูล — จึงไม่ทำซ้ำที่ frontend
//
// ภาพรวมการทำงาน (อ่านจากบนลงล่างได้เลย):
//   1. buildImportPreviewItems() : รับรถดิบจากไฟล์ -> เติมข้อมูลจากบิล -> ตรวจสอบ
//   2. collectImportErrors()     : กฎการตรวจสอบรถ 1 คัน (คืน error ทุกอันเป็น array)
//   3. revalidatePreviewItems()  : ตรวจสอบซ้ำ ใช้ตอนผู้ใช้แก้ค่าในตาราง preview
//
// รถคันไหนที่ยังมี error (importError ไม่ว่าง) จะขึ้นข้อความผิดพลาดในตาราง
// และปุ่ม "ยืนยันนำเข้า" จะกรองทิ้ง = ไม่ให้เข้าระบบ
// ============================================================================

import type { ReceiveVehicleItem, StockReceiveFormData } from '@/regionAPI/st/st_stock_receive/types';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

// รถ 1 คันในตาราง preview = ข้อมูลรถปกติ + ช่องบอกข้อผิดพลาด
//   importError  = ข้อความรวมทุก error ต่อด้วย " | " (เอาไว้เช็คว่าผ่านไหม: '' = ผ่าน)
//   importErrors = แยกเป็นรายการ ทีละ error (เอาไว้ให้ UI แสดงทีละบรรทัด + ปุ่มดูเพิ่มเติม)
export type ImportPreviewItem = ReceiveVehicleItem & {
  importError?: string;
  importErrors?: string[];
};

// ----------------------------------------------------------------------------
// ImportValidationContext = "ข้อมูลแวดล้อม" ที่ต้องใช้ประกอบการตรวจสอบ
// หน้า container (ReceiveFormContainer.tsx) เป็นคนเตรียมข้อมูลพวกนี้แล้วส่งเข้ามา
// ----------------------------------------------------------------------------
export interface ImportValidationContext {
  // ข้อมูลหัวบิล (สาขา, วันที่รับ, เลขใบส่ง ฯลฯ) ที่ผู้ใช้กรอกไว้ด้านบน
  formData: StockReceiveFormData;

  // รายการรถที่ผู้ใช้ "คีย์เองด้วยมือ" อยู่แล้วในหน้านี้ (เอาไว้เช็คเลขตัวถังซ้ำ)
  vehicleList: ReceiveVehicleItem[];

  // รถทั้งหมดที่มีอยู่แล้วในสต็อกหลัก (master) เอาไว้เช็คว่าเลขตัวถังเคยรับเข้ามาแล้วหรือยัง
  masterVehicles: { chassis_no: string; engine_no?: string; contract_no?: string; receive_id?: string }[];

  // บิลรับรถทั้งหมดในระบบ เอาไว้ดูว่าบิลที่เกี่ยวข้องถูกยกเลิกไปแล้วหรือไม่
  allItems: StockReceiveItem[];

  // ตำแหน่งจัดเก็บเริ่มต้น (รหัส/ชื่อคลัง) เอาไว้เติมให้รถแต่ละคันตอนนำเข้า
  defaultLocation?: string;

  // ข้อมูล Master สำหรับเช็คว่า ยี่ห้อ/รุ่น/สี ที่กรอกมา มีในระบบหรือไม่
  masterBrands?: { id: number; name: string }[];
  masterModels?: { id: number; name: string; brand_id?: number; code?: string }[];
  masterColors?: { id: number; name: string }[];
}

// ----------------------------------------------------------------------------
// applyBillContextToImportItem
// เติมข้อมูลจาก "หัวบิล" (formData) ลงในรถแต่ละคันที่นำเข้ามา
// เพราะไฟล์ Excel มักมีแค่ เลขตัวถัง/ยี่ห้อ/สี ฯลฯ แต่ไม่มี สาขา/วันที่รับ/เลขใบกำกับ
// ฟังก์ชันนี้จึงเอาค่าจากบิลมาเติมให้ครบ
//
// หลักการอ่านโค้ด: `A || B` แปลว่า "ใช้ A ถ้ามีค่า ถ้า A ว่างให้ใช้ B แทน"
// ----------------------------------------------------------------------------
const applyBillContextToImportItem = (
  item: ReceiveVehicleItem,
  formData: StockReceiveFormData,
  defaultLocation: string,
): ReceiveVehicleItem => {
  const deliveryNo = (formData.delivery_no || '').trim();

  // เลขใบกำกับภาษี:
  //   - ถ้าติ๊ก "แยกใบกำกับ" (is_separate_invoice) -> ใช้เลขใบกำกับที่กรอกแยกไว้
  //   - ถ้าไม่ติ๊ก -> ใช้เลขใบส่งสินค้าเป็นเลขใบกำกับด้วยเลย
  const taxNo = formData.is_separate_invoice
    ? (formData.invoice_no || '').trim()
    : deliveryNo;
  const taxDate = formData.is_separate_invoice
    ? formData.invoice_date || ''
    : formData.delivery_date || '';

  return {
    ...item, // คงค่าเดิมของรถไว้ก่อน แล้วเขียนทับเฉพาะช่องที่ต้องเติมจากบิล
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

// ----------------------------------------------------------------------------
// collectImportErrors
// เก็บ "ทุกข้อผิดพลาด" ของรถ 1 คัน แล้วคืนเป็น array (ปัจจุบันเช็คเฉพาะเลขตัวถัง)
//
// พารามิเตอร์:
//   item         = รถที่กำลังตรวจ
//   ctx          = ข้อมูลแวดล้อม (รายการรถที่คีย์อยู่ / สต็อกหลัก / บิลทั้งหมด)
//   siblingItems = รถคันอื่น ๆ ในไฟล์เดียวกัน (เอาไว้เช็คเลขตัวถังซ้ำในไฟล์)
//
// วิธีทำงาน: เจอกฎแรกที่ผิด ให้คืนทันที (เลขตัวถังผิดข้อเดียวก็พอที่จะกันไม่ให้นำเข้า)
// ----------------------------------------------------------------------------
export const collectImportErrors = (
  item: ReceiveVehicleItem,
  ctx: ImportValidationContext,
  siblingItems: ReceiveVehicleItem[],
): string[] => {
  const errors: string[] = [];

  // กฎที่ 1: ต้องมีเลขตัวถัง
  const chassis = (item.chassis_no || '').trim().toUpperCase();
  if (!chassis) {
    errors.push('ไม่มีเลขตัวถัง');
  } else {
    // กฎที่ 2: ต้องไม่ซ้ำกับรถที่คีย์เองในหน้านี้
    const dupInList = ctx.vehicleList.some((v) => v.chassis_no.toUpperCase() === chassis);
    if (dupInList) errors.push('เลขตัวถังซ้ำกับในรายการที่คีย์อยู่');

    // กฎที่ 3: ต้องไม่ซ้ำกับรถคันอื่นในไฟล์เดียวกัน
    const dupInBatch = siblingItems.filter(
      (v) => v.id !== item.id && v.chassis_no.toUpperCase() === chassis,
    );
    if (dupInBatch.length > 0) errors.push('เลขตัวถังซ้ำกับในไฟล์นำเข้า');

    // กฎที่ 4: ต้องไม่ซ้ำกับรถในสต็อกที่ยังไม่ได้ขาย
    //   ถือว่า "ซ้ำ" ก็ต่อเมื่อ: มีในสต็อก + ยังไม่มีสัญญาขาย (contract_no) + บิลไม่ถูกยกเลิก
    const masterDup = ctx.masterVehicles.find((mv) => mv.chassis_no.toUpperCase() === chassis);
    const assocBill = masterDup ? ctx.allItems.find((i) => i.receive_id === masterDup.receive_id) : null;
    const isBillCancelled = assocBill && assocBill.status === 'cancelled';
    const isMasterUnsold = masterDup && !masterDup.contract_no && !isBillCancelled;
    if (isMasterUnsold) errors.push('เลขตัวถังซ้ำกับในสต็อกปัจจุบัน (ยังไม่ขาย)');
  }

  // กฎที่ 5: ตรวจสอบยี่ห้อ (Brand)
  if (!item.brand || item.brand.trim() === '') {
    errors.push('กรุณาระบุยี่ห้อ');
  } else if (ctx.masterBrands) {
    const brandNameLower = item.brand.trim().toLowerCase();
    const brandExists = ctx.masterBrands.some((b) => b.name.toLowerCase() === brandNameLower);
    if (!brandExists) errors.push(`ไม่พบยี่ห้อ "${item.brand}" ในระบบ`);
  }

  // กฎที่ 6: ตรวจสอบรุ่น (Model)
  if (!item.model_desc || item.model_desc.trim() === '') {
    errors.push('กรุณาระบุรุ่น');
  } else if (ctx.masterModels) {
    const modelNameLower = item.model_desc.trim().toLowerCase();
    const modelExists = ctx.masterModels.some(
      (m) => m.name?.toLowerCase() === modelNameLower || (m.code && m.code.toLowerCase() === modelNameLower)
    );
    if (!modelExists) errors.push(`ไม่พบรุ่น "${item.model_desc}" ในระบบ`);
  }

  // กฎที่ 7: ตรวจสอบสี (Color)
  if (!item.color || item.color.trim() === '') {
    errors.push('กรุณาระบุสี');
  } else if (ctx.masterColors) {
    const colorNameLower = item.color.trim().toLowerCase();
    const colorExists = ctx.masterColors.some((c) => c.name?.toLowerCase() === colorNameLower);
    if (!colorExists) errors.push(`ไม่พบสี "${item.color}" ในระบบ`);
  }

  return errors;
};

// ----------------------------------------------------------------------------
// buildImportPreviewItems
// ใช้ครั้งแรกทันทีหลังอ่านไฟล์ Excel เสร็จ
//   1. ให้ id กับรถทุกคัน (ถ้ายังไม่มี) เพื่อใช้อ้างอิงในตาราง
//   2. เติมข้อมูลจากหัวบิล (applyBillContextToImportItem)
//   3. ตรวจสอบทุกคัน แล้วแนบ importError / importErrors ไว้กับแต่ละคัน
// ----------------------------------------------------------------------------
export const buildImportPreviewItems = (
  importedItems: ReceiveVehicleItem[],
  ctx: ImportValidationContext,
): ImportPreviewItem[] => {
  const defaultLocation = ctx.defaultLocation || '';

  // ขั้น 1-2: ให้ id + เติมข้อมูลจากบิล
  const withContext = importedItems.map((item, idx) =>
    applyBillContextToImportItem(
      { ...item, id: item.id || Date.now() + idx },
      ctx.formData,
      defaultLocation,
    ),
  );

  // ขั้น 3: ตรวจสอบทุกคัน (ส่ง withContext เป็น siblingItems เพื่อเช็คเลขซ้ำกันเองในไฟล์)
  return withContext.map((item) => {
    const errors = collectImportErrors(item, ctx, withContext);
    return { ...item, importErrors: errors, importError: errors.join(' | ') };
  });
};

// ----------------------------------------------------------------------------
// revalidatePreviewItems
// ใช้ตรวจสอบซ้ำ "หลังผู้ใช้แก้ค่าในตาราง" หรือ "หลังลบบางแถว"
// ต่างจาก buildImportPreviewItems ตรงที่ไม่เติมข้อมูลจากบิลใหม่ (เพราะเติมไปแล้ว)
// แค่รันกฎตรวจสอบใหม่ให้สถานะผ่าน/ไม่ผ่าน อัปเดตตามค่าล่าสุด
// ----------------------------------------------------------------------------
export const revalidatePreviewItems = (
  items: ImportPreviewItem[],
  ctx: ImportValidationContext,
): ImportPreviewItem[] =>
  items.map((item) => {
    const errors = collectImportErrors(item, ctx, items);
    return { ...item, importErrors: errors, importError: errors.join(' | ') };
  });
