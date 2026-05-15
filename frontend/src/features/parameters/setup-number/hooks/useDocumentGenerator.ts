import { useCallback } from 'react';
import { useNumberSetup } from './useNumberSetup';

/**
 * Hook สำหรับช่วย Generate เลขที่เอกสาร (Running Number)
 * อ้างอิงตามรูปแบบที่ตั้งค่าไว้ใน setup-number
 */
export const useDocumentGenerator = () => {
  const { formatConfig, activeDocumentCodes } = useNumberSetup();

  /**
   * สร้างเลขที่เอกสารลำดับถัดไป
   * @param tabId ประเภทเอกสาร (เช่น 'tax', 'inbound', 'outbound')
   * @param documentLabel ชื่อประเภทเอกสาร (เช่น 'รับสินค้า', 'โอนย้าย')
   */
  const generateDocumentNumber = useCallback((documentCode: string, branchCodeParam?: string) => {
    const now = new Date();
    const buddhistYear = now.getFullYear() + 543;
    
    // 1. รหัสสาขา (ลำดับความสำคัญ: Param > Config > Default)
    const branchPart = branchCodeParam || formatConfig.branchCode.trim() || 'B01';
    
    // 2. รหัสเอกสาร
    const docPart = documentCode || 'DOC';
    
    // 3. ปี (พ.ศ.)
    const yearPart = formatConfig.yearFormat === '4' 
      ? String(buddhistYear) 
      : String(buddhistYear).slice(-2);
      
    // 4. เดือน
    const monthPart = formatConfig.includeMonth 
      ? String(now.getMonth() + 1).padStart(2, '0') 
      : '';
      
    // 5. Running Number
    const runningPart = '1'.padStart(formatConfig.runningDigits, '0');
    
    const separator = formatConfig.separator || '-';
    
    let result = `${branchPart}${separator}${docPart}${separator}${yearPart}`;
    if (monthPart) result += monthPart;
    result += `${separator}${runningPart}`;
    
    return result;
  }, [formatConfig]);

  return {
    generateDocumentNumber,
    formatConfig,
  };
};
