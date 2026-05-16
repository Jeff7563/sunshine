import { useCallback } from 'react';
import { useNumberSetup } from './useNumberSetup';

/**
 * Hook สำหรับช่วย Generate เลขที่เอกสาร (Running Number)
 * อ้างอิงตามรูปแบบที่ตั้งค่าไว้ใน setup-number
 */
export const useDocumentGenerator = () => {
  const { formatConfig } = useNumberSetup();

  /**
   * สร้างเลขที่เอกสารลำดับถัดไป
   * @param tabId ประเภทเอกสาร (เช่น 'tax', 'inbound', 'outbound')
   * @param documentLabel ชื่อประเภทเอกสาร (เช่น 'รับสินค้า', 'โอนย้าย')
   */
  const generateDocumentNumber = useCallback((documentCode: string, branchCodeParam?: string) => {
    const now = new Date();
    const buddhistYear = now.getFullYear() + 543;
    
    // 1. รหัสสาขา
    const branchPart = branchCodeParam || formatConfig.branchCode.trim() || 'B01';
    
    // 2. รหัสเอกสาร
    const docPart = documentCode || 'DOC';
    
    // 3. ปี (พ.ศ.) และ เดือน
    const yearPart = formatConfig.yearFormat === '4' 
      ? String(buddhistYear) 
      : String(buddhistYear).slice(-2);
      
    const monthPart = formatConfig.includeMonth 
      ? String(now.getMonth() + 1).padStart(2, '0') 
      : '';
      
    const separator = formatConfig.separator || '-';
    const prefix = `${branchPart}${separator}${docPart}${separator}${yearPart}${monthPart}${separator}`;

    // 5. Running Number (Check from localStorage for Mock Mode)
    let nextNumber = 1;
    
    // Map documentCode to localStorage keys (Aligned with services)
    const storageKeyMap: Record<string, string> = {
      'SR': 'STOCK_RECEIVE_V4',
      'TR': 'STOCK_TRANSFER_V4',
      'RE': 'STOCK_REPAIR_V4',
      'RC': 'STOCK_RECALL_V4',
      'CS': 'STOCK_COST_V4',
    };

    const storageKey = storageKeyMap[documentCode];
    if (storageKey) {
      try {
        const localData = localStorage.getItem(storageKey);
        if (localData) {
          const items = JSON.parse(localData);
          if (Array.isArray(items)) {
            // ค้นหาเลขที่รันสูงสุดที่มี prefix เดียวกัน
            const existingNumbers = items
              .map(item => {
                const id = item.receive_id || item.transfer_id || item.repair_id || item.recall_id || item.cost_id || item.id || '';
                if (typeof id === 'string' && id.startsWith(prefix)) {
                  const parts = id.split(separator);
                  const lastPart = parts[parts.length - 1];
                  return parseInt(lastPart || '0', 10);
                }
                return 0;
              })
              .filter(num => !isNaN(num));

            if (existingNumbers.length > 0) {
              nextNumber = Math.max(...existingNumbers) + 1;
            }
          }
        }
      } catch (e) {
        console.warn('Failed to parse local storage for document number generation', e);
      }
    }

    const runningPart = String(nextNumber).padStart(formatConfig.runningDigits, '0');
    return `${prefix}${runningPart}`;
  }, [formatConfig]);

  return {
    generateDocumentNumber,
    formatConfig,
  };
};
