import * as XLSX from 'xlsx';
import type { ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';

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
  'เลขใบกำกับ': 'tax_invoice_no',
  'เลขที่ใบกำกับ': 'tax_invoice_no',
  'วันที่ใบกำกับ': 'tax_invoice_date',
  'เลขที่ใบแจ้งหนี้': 'invoice_no',
  'เลขที่ใบกำกับภาษี': 'tax_invoice_no',
  'เลขที่แจ้งย้าย': 'transfer_no',
  'วันที่แจ้งย้าย': 'transfer_date',
  'รหัสเจ้าหนี้': 'supplier_id',
  'วันจดทะเบียน': 'registration_date',
  'ปีทีผลิต': 'manufacture_year',
  'เลขที่ใบลดหนี้': 'credit_note_no',
  'วันที่ใบลดหนี้': 'credit_note_date',
  'หมายเหตุ': 'remark',
  // English headers from new format
  'Model': 'model_desc',
  'Type': 'type_code',
  'Color': 'color',
  'Frame No.': 'chassis_no',
  'Engine No.': 'engine_no',
  'Invoice No.': 'invoice_no',
  'Tax Invoice No.': 'tax_invoice_no',
};

/**
 * Export data to Excel
 */
export const exportToExcel = (data: Partial<ReceiveVehicleItem>[], fileName: string = 'vehicle_data.xlsx') => {
  // Map data to Thai headers
  const exportData = data.map((item) => {
    const row: any = {};
    Object.entries(EXCEL_FIELD_MAP).forEach(([header, key]) => {
      let value = (item as any)[key];
      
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

export const exportRawToExcel = (data: any[], fileName: string = 'export.xlsx', sheetName: string = 'Data') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
};

export const prepareRawExcelDownload = (
  data: any[],
  fileName: string = 'export.xlsx',
  sheetName: string = 'Data',
) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);

  return {
    fileName,
    url,
    revoke: () => URL.revokeObjectURL(url),
  };
};

const handleDateObj = (val: Date): string => {
  if (!Number.isNaN(val.getTime())) {
    const shifted = new Date(val.getTime() + 12 * 60 * 60 * 1000);
    const year = shifted.getUTCFullYear();
    const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const day = String(shifted.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return '';
};

const handleSerialNum = (val: number): string => {
  const date = new Date((val - 25569) * 86400 * 1000);
  if (!Number.isNaN(date.getTime())) {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return '';
};

const handleStringDate = (trimmed: string): string => {
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return handleSerialNum(Number(trimmed));
  }
  const parts = trimmed.split('/');
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    const d = Number.parseInt(parts[0], 10);
    const m = Number.parseInt(parts[1], 10) - 1;
    let y = Number.parseInt(parts[2], 10);
    if (y > 2400) y = y - 543;
    const date = new Date(y, m, d);
    if (!Number.isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return '';
};

export const parseExcelDate = (val: any): string => {
  if (val === undefined || val === null) return '';
  if (val instanceof Date) return handleDateObj(val) || String(val);
  if (typeof val === 'number') return handleSerialNum(val) || String(val);
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    return handleStringDate(trimmed) || trimmed;
  }
  return String(val);
};

const mapExcelRow = (row: any, idx: number): ReceiveVehicleItem => {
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
    
    if ([
      'engine_size', 'manufacture_year', 'mileage', 'sale_price_vat',
      'cost_before_vat', 'cost_vat', 'cost_total',
      'repair_before_vat', 'repair_vat', 'repair_total',
      'total_before_vat', 'total_vat', 'total_cost'
    ].includes(key)) {
      value = Number(value) || 0;
    } else if ([
      'receive_date', 'invoice_date', 'tax_invoice_date',
      'transfer_date', 'registration_date', 'credit_note_date'
    ].includes(key)) {
      value = parseExcelDate(value);
    }
    
    if (value !== undefined) {
      item[key] = value;
    }
  });
  
  return item as ReceiveVehicleItem;
};

const parseWorkbookRows = (workbook: XLSX.WorkBook): ReceiveVehicleItem[] => {
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('File must have at least one sheet');
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) throw new Error('Worksheet not found');

  const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

  let headerRowIdx = 0;
  for (let i = 0; i < rawData.length; i++) {
    const row = rawData[i];
    if (!row) continue;
    if (row.includes('Frame No.') || row.includes('เลขตัวถัง') || row.includes('Engine No.') || row.includes('เลขเครื่อง')) {
      headerRowIdx = i;
      break;
    }
  }

  const headers = rawData[headerRowIdx] || [];
  const jsonData = [];

  for (let i = headerRowIdx + 1; i < rawData.length; i++) {
    const row = rawData[i];
    if (!row || row.length === 0 || row.every((val) => val === undefined || val === null || val === '')) continue;

    const rawText = row.join('').trim();
    if (rawText.startsWith('*')) continue;
    if (rawText.includes('*อัพได้')) continue;

    const obj: any = {};
    headers.forEach((header: string, index: number) => {
      if (header && typeof header === 'string') {
        obj[header.trim()] = row[index];
      }
    });

    if (obj['Engine No.'] && typeof obj['Engine No.'] === 'string') {
      obj['Engine No.'] = obj['Engine No.'].replace(/-\s+/, '-');
    }
    const cleanInvoice = (key: string) => {
      if (obj[key] && typeof obj[key] === 'string') {
        obj[key] = obj[key].replace(/^#/, '');
      }
    };
    ['Invoice No.', 'Tax Invoice No.', 'เลขที่Invoi', 'เลขใบกำกับ', 'เลขที่ใบกำกับ', 'เลขที่ใบแจ้งหนี้', 'เลขที่ใบกำกับภาษี'].forEach(cleanInvoice);

    if (!obj['Frame No.'] && !obj['Engine No.'] && !obj['Model'] && !obj['เลขตัวถัง'] && !obj['เลขเครื่อง']) continue;
    if (obj['Frame No.'] && typeof obj['Frame No.'] === 'string' && obj['Frame No.'].startsWith('*')) continue;
    if (obj['Color'] && typeof obj['Color'] === 'string' && obj['Color'].startsWith('*')) continue;

    jsonData.push(obj);
  }

  return jsonData.map((row, idx) => mapExcelRow(row, idx));
};

export const importFromExcel = async (file: File): Promise<ReceiveVehicleItem[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });
    return parseWorkbookRows(workbook);
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
};

export const importFromFile = async (file: File): Promise<ReceiveVehicleItem[]> => {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.csv')) {
    try {
      const text = await file.text();
      const workbook = XLSX.read(text, { type: 'string', cellDates: true });
      return parseWorkbookRows(workbook);
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error));
    }
  }
  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
    return importFromExcel(file);
  }
  throw new Error('Unsupported file type');
};
