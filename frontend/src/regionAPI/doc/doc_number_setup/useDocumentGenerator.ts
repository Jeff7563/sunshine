import { useCallback } from 'react';
import { useNumberSetup } from './useNumberSetup';
import { useAuth } from '@/regionAPI/auth/useAuth';

export const useDocumentGenerator = () => {
  const { formatConfig, documents } = useNumberSetup();
  const { account } = useAuth();

  const generateDocumentNumber = useCallback((documentCode: string) => {
    const now = new Date();
    const buddhistYear = now.getFullYear() + 543;
    const branchPart = account?.branch_code || 'BRANCH';

    // ค้นหา code จาก documents ที่ user ตั้งไว้
    const found = documents.find((d) => d.code === documentCode);
    const docPart = found?.code || documentCode || 'DOC';

    const yearPart = formatConfig.yearFormat === '4'
      ? String(buddhistYear)
      : String(buddhistYear).slice(-2);

    const monthPart = formatConfig.includeMonth
      ? String(now.getMonth() + 1).padStart(2, '0')
      : '';

    const sep = formatConfig.separator || '-';
    const prefix = [branchPart, docPart, `${yearPart}${monthPart ? sep + monthPart : ''}`].join(sep) + sep;

    // Running number จาก localStorage ของแต่ละโมดูล
    const storageKeyMap: Record<string, string> = {
      SR: 'STOCK_RECEIVE_V4',
      TRF: 'STOCK_TRANSFER_V4',
      TRW: 'STOCK_TRANSFER_V4',
      JOB: 'STOCK_REPAIR_V4',
      RCL: 'STOCK_RECALL_V4',
      CST: 'STOCK_COST_V4',
      QT: 'QUOTATION_V1',
    };

    let nextNumber = 1;
    const storageKey = storageKeyMap[documentCode];
    if (storageKey) {
      try {
        const localData = localStorage.getItem(storageKey);
        if (localData) {
          const items = JSON.parse(localData);
          if (Array.isArray(items)) {
            const nums = items
              .map((item: any) => {
                const id = item.receive_id || item.transfer_no || item.job_no || item.recall_no || item.cost_code || item.id || '';
                if (typeof id === 'string' && id.startsWith(prefix)) {
                  const parts = id.split(sep);
                  return parseInt(parts[parts.length - 1] || '0', 10);
                }
                return 0;
              })
              .filter((n: number) => !isNaN(n));
            if (nums.length > 0) nextNumber = Math.max(...nums) + 1;
          }
        }
      } catch { /* ignore */ }
    }

    const runningPart = String(nextNumber).padStart(formatConfig.runningDigits, '0');
    return `${prefix}${runningPart}`;
  }, [formatConfig, documents, account]);

  return { generateDocumentNumber, formatConfig };
};
