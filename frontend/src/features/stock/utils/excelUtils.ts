import * as XLSX from 'xlsx';
import type { ReceiveVehicleItem } from '../stock-receive/types';

/**
 * Mapping between Excel Headers (Thai) and ReceiveVehicleItem keys
 */
const EXCEL_FIELD_MAP: { [key: string]: string } = {
  'เลขที่รับ': 'receive_id',
  'วันที่รับ': 'receive_date',
  'สาขาที่รับ': 'branch_name',
  'ประเภทรถ': 'condition',
  'เลขตัวถัง': 'chassis_no',
  'เลขเครื่อง': 'engine_no',
  'ทะเบียนรถ': 'license_plate',
  'ยี่ห้อ': 'brand',
  'รุ่น': 'model_desc',
  'รุ่นย่อย': 'sub_model',
  'แบบ (TH)': 'type_code',
  'สี': 'color',
  'ขนาด (cc)': 'engine_size',
  'ปีที่ผลิต': 'manufacture_year',
  'ไมล์': 'mileage',
  'วันสิ้นสุดภาษี': 'Tax_Expire_Dat',
  'ที่เก็บสินค้า': 'location',
  'ราคาขาย+VAT': 'sale_price_vat',
  'เกรดรับเข้า': 'receive_condition',
  'เกรดส่งออก': 'current_status',
  'ที่มาของรถ': 'source_from',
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
export const importFromExcel = (file: File): Promise<ReceiveVehicleItem[]> => {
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
            if (['engine_size', 'manufacture_year', 'mileage', 'sale_price_vat'].includes(key as string)) {
              value = Number(value) || 0;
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
