import * as XLSX from 'xlsx';
import type { ReceiveVehicleItem } from '../pd/stock-receive/types';

/**
 * Mapping between Excel Headers (Thai) and ReceiveVehicleItem keys
 */
const EXCEL_FIELD_MAP: { [key: string]: string } = {
  'เลขใบรับสินค้า': 'receive_id',
  'วันที่ใบรับ': 'receive_date',
  'สาขาที่รับ': 'branch_name',
  'ยี่ห้อ': 'brand',
  'รุ่น': 'model_desc',
  'แบบ': 'type_code',
  'สี': 'color',
  'ขนาด': 'engine_size',
  'เลขตัวถัง': 'chassis_no',
  'สถานะรถ': 'stock_status',
  'เลขเครื่อง': 'engine_no',
  'เลขไมล์': 'mileage',
  'ประเภทกลุ่ม': 'product_type',
  'เลขทะเบียน': 'license_plate',
  'ราคาทุนก่อนภาษี': 'cost_before_vat',
  'ภาษีราคาทุน': 'cost_vat',
  'ราคาทุนรวมภาษี': 'cost_total',
  'ค่าซ่อมก่อนภาษี': 'repair_before_vat',
  'ภาษีค่าซ่อม': 'repair_vat',
  'ค่าซ่อมรวมภาษี': 'repair_total',
  'ทุนก่อนVatทั้งหมด': 'total_before_vat',
  'ภาษีทุนทั้งหมด': 'total_vat',
  'ทุนรวมภาษีทั้งหมด': 'sale_price_vat',
  'ที่เก็บสินค้า': 'location',
  'เลขที่Invoi': 'invoice_no',
  'วันที่Inv': 'invoice_date',
  'เลขที่ใบกำกับ': 'tax_invoice_no',
  'วันที่ใบกำกับ': 'tax_invoice_date',
  'เลขที่แจ้งย้าย': 'transfer_no',
  'วันที่แจ้งย้าย': 'transfer_date',
  'รหัสเจ้าหนี้': 'supplier_id',
  'วันจดทะเบียน': 'registration_date',
  'ปีทีผลิต': 'manufacture_year',
  'เลขที่ใบลดหนี้': 'credit_note_no',
  'วันที่ใบลดหนี้': 'credit_note_date',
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
 * Helper to parse Excel dates (both serial numbers and strings) to YYYY-MM-DD format
 */
export const parseExcelDate = (val: any): string => {
  if (val === undefined || val === null) return '';
  
  if (val instanceof Date) {
    if (!isNaN(val.getTime())) {
      // 🚨 12-Hour UTC Shift Algorithm: Add 12 hours to push any local/UTC midnight to the correct calendar day UTC
      const shifted = new Date(val.getTime() + 12 * 60 * 60 * 1000);
      const year = shifted.getUTCFullYear();
      const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
      const day = String(shifted.getUTCDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  
  if (typeof val === 'number') {
    // Excel serial dates represent midnight UTC, so use UTC methods here!
    const date = new Date((val - 25569) * 86400 * 1000);
    if (!isNaN(date.getTime())) {
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, '0');
      const day = String(date.getUTCDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    
    // Check if the string itself is a serial number
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      const date = new Date((num - 25569) * 86400 * 1000);
      if (!isNaN(date.getTime())) {
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const day = String(date.getUTCDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    }

    // Try parsing standard DD/MM/YYYY or D/M/YYYY
    const parts = trimmed.split('/');
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1; // 0-indexed month
      let y = parseInt(parts[2], 10);
      
      // Handle Buddhist era (e.g. 2567 -> 2024)
      if (y > 2400) {
        y = y - 543;
      }
      
      const date = new Date(y, m, d);
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    }
    
    const parsed = new Date(trimmed);
    if (!isNaN(parsed.getTime())) {
      const year = parsed.getFullYear();
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  
  return String(val);
};

/**
 * Import data from Excel
 */
export const importFromExcel = (file: File): Promise<ReceiveVehicleItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error('Excel file must have at least one sheet');
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet as any);

        // Map Thai headers back to keys
        const importedItems: ReceiveVehicleItem[] = jsonData.map((row: any, idx) => {
          const item: any = { 
            id: Date.now() + idx,
            chassis_no: '',
            engine_no: '',
            license_plate: '',
            brand: '',
            model_desc: '',
            sub_model: '',
            color: '',
            type_code: '',
            engine_size: 0,
            manufacture_year: 0,
            mileage: 0,
            location: '',
            sale_price_vat: 0
          };
          
          Object.entries(EXCEL_FIELD_MAP).forEach(([header, key]) => {
            let value = row[header];
            
            // Clean/Transform values
            if ([
              'engine_size', 'manufacture_year', 'mileage', 'sale_price_vat',
              'cost_before_vat', 'cost_vat', 'cost_total',
              'repair_before_vat', 'repair_vat', 'repair_total',
              'total_before_vat', 'total_vat', 'total_cost'
            ].includes(key as string)) {
              value = Number(value) || 0;
            } else if ([
              'receive_date', 'invoice_date', 'tax_invoice_date',
              'transfer_date', 'registration_date', 'credit_note_date'
            ].includes(key as string)) {
              value = parseExcelDate(value);
            }
            
            if (value !== undefined) {
              item[key as string] = value;
            }
          });
          
          return item as ReceiveVehicleItem;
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
