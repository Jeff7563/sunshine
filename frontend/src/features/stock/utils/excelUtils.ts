import * as XLSX from 'xlsx';
import type { ReceiveVehicleItem } from '../stock-receive/types';

/**
 * Mapping between Excel Headers (Thai) and ReceiveVehicleItem keys
 */
const EXCEL_FIELD_MAP: { [key: string]: string } = {
  'เลขใบรับสินค้า': 'receive_code',
  'วันที่ใบรับ': 'receive_date',
  'สาขาที่รับ': 'branch_name',
  'ประเภทสินค้าเข้า': 'condition',
  'เลขตัวถัง': 'chassis_no',
  'เลขเครื่อง': 'engine_no',
  'ทะเบียนรถ': 'license_plate',
  'ยี่ห้อ': 'brand',
  'รุ่น': 'model',
  'รุ่นย่อย': 'sub_model',
  'แบบ (TH)': 'type_code',
  'แบบ (Variant)': 'variant',
  'สี': 'color',
  'ขนาด (cc)': 'cc',
  'ปีที่ผลิต': 'year',
  'ประเภทสินค้า': 'product_type',
  'สถานะภาพรถ': 'vehicle_condition',
  'ไมล์': 'mileage',
  'ผู้ตรวจรับ': 'receiver_code',
  'จุดรับรถ': 'receive_location',
  'เลขที่คัดแจ้ง': 'transfer_notice_no',
  'วันที่คัดแจ้ง': 'transfer_notice_date',
  'วันที่รับรถ': 'last_receive_date',
  'วันสิ้นสุดการเสียภาษี': 'tax_expire_date',
  'ที่เก็บสินค้า': 'storage_location',
  'ราคาขาย+VAT': 'sell_price_vat',
  'เกรดรับเข้า': 'inbound_grade',
  'เกรดส่งออก': 'outbound_grade',
  'สถานะรถ(แหล่งที่มา)': 'source_from',
  'หมายเหตุ': 'remark',
};

/**
 * Export data to Excel
 */
export const exportToExcel = (data: Partial<ReceiveVehicleItem>[], fileName: string = 'vehicle_data.xlsx') => {
  // Map data to Thai headers
  const exportData = data.map((item) => {
    const row: any = {};
    Object.entries(EXCEL_FIELD_MAP).forEach(([header, key]) => {
      let value = (item as any)[key as string];
      
      // Transform boolean/enum if needed
      if (key === 'vehicle_condition') {
        value = value === 'new' ? 'ใหม่' : 'เก่า (มือสอง)';
      }
      
      row[header] = value ?? '';
    });
    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Vehicle History');

  // Trigger download
  XLSX.writeFile(workbook, fileName);
};

/**
 * Generic Export to Excel
 */
export const exportRawToExcel = (data: any[], fileName: string = 'export.xlsx', sheetName: string = 'Data') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
};

/**
 * Import data from Excel
 */
export const importFromExcel = (file: File): Promise<Partial<ReceiveVehicleItem>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Map Thai headers back to keys
        const importedItems: Partial<ReceiveVehicleItem>[] = jsonData.map((row: any, idx) => {
          const item: any = { id: Date.now() + idx }; // Temp ID
          
          Object.entries(EXCEL_FIELD_MAP).forEach(([header, key]) => {
            let value = row[header];
            
            // Clean/Transform values
            if (key === 'vehicle_condition') {
              value = value?.toString().includes('ใหม่') ? 'new' : 'used';
            }
            if (['cc', 'year', 'mileage', 'sell_price_vat'].includes(key as string)) {
              value = Number(value) || 0;
            }
            
            item[key as string] = value || '';
          });
          
          return item as Partial<ReceiveVehicleItem>;
        });

        resolve(importedItems);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
