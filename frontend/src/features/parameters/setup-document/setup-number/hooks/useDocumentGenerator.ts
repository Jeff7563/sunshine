import { useCallback } from 'react';
import { useNumberSetup } from './useNumberSetup';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { INITIAL_DOCUMENT_CODES } from '../constants/numberSetup.constants';

/**
 * Hook สำหรับช่วย Generate เลขที่เอกสาร (Running Number)
 * อ้างอิงตามรูปแบบที่ตั้งค่าไว้ใน setup-number
 */
export const useDocumentGenerator = () => {
  const { formatConfig } = useNumberSetup();
  const { account } = useAuth();

  /**
   * สร้างเลขที่เอกสารลำดับถัดไป
   * @param tabId ประเภทเอกสาร (เช่น 'tax', 'inbound', 'outbound')
   * @param documentLabel ชื่อประเภทเอกสาร (เช่น 'รับสินค้า', 'โอนย้าย')
   */
  const generateDocumentNumber = useCallback((documentCode: string, branchCodeParam?: string) => {
    const now = new Date();
    const buddhistYear = now.getFullYear() + 543;
    // 1. รหัสสาขา (ยึดตามที่แสดงในหน้า parameters คือ account?.branch_code)
    const resolvedBranch = account?.branch_code;
    const branchPart = resolvedBranch || 'BRANCH';
    
    // 2. รหัสเอกสาร (ค้นหาจาก localStorage ตาม setup parameters)
    let docPart = documentCode || 'DOC';
    try {
      // Find ID of the original document code
      let docId: number | null = null;
      let targetTab: string | null = null;
      for (const [tabId, codes] of Object.entries(INITIAL_DOCUMENT_CODES)) {
        const found = codes.find(c => c.code === documentCode);
        if (found) {
          docId = found.id;
          targetTab = tabId;
          break;
        }
      }
      
      if (docId !== null && targetTab !== null) {
        const storedRaw = window.localStorage.getItem('setup-number-document-codes');
        if (storedRaw) {
          const storedParsed = JSON.parse(storedRaw);
          const tabCodes = storedParsed[targetTab] || [];
          const customCode = tabCodes.find((c: any) => c.id === docId);
          if (customCode && customCode.code) {
            docPart = customCode.code;
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse custom document code', e);
    }
    
    // 3. ปี (พ.ศ.) และ เดือน
    const yearPart = formatConfig.yearFormat === '4' 
      ? String(buddhistYear) 
      : String(buddhistYear).slice(-2);
      
    const monthPart = formatConfig.includeMonth 
      ? String(now.getMonth() + 1).padStart(2, '0') 
      : '';
      
    const separator = formatConfig.separator || '-';
    const prefix = `${branchPart}${separator}${docPart}${separator}${yearPart}${monthPart}${separator}`;

    // 5. Running Number (Check from localStorage for ui Mode)
    let nextNumber = 1;
    
    // Map documentCode to localStorage keys (Aligned with services)
    const storageKeyMap: Record<string, string> = {
      'SR': 'STOCK_RECEIVE_V4',
      'TRF': 'STOCK_TRANSFER_V4',
      'TRW': 'STOCK_TRANSFER_V4',
      'JOB': 'STOCK_REPAIR_V4',
      'RCL': 'STOCK_RECALL_V4',
      'CST': 'STOCK_COST_V4',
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
                const id = item.receive_id || item.transfer_no || item.job_no || item.recall_no || item.cost_code || item.id || '';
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
