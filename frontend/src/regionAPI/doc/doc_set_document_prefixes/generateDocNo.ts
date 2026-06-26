import { docSetDocumentPrefixAPI } from './api';
import { Alert } from '@/utils/sweetalert';

const thaiNow = (): { buddhistYear: number; month: string; day: string } => {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  return {
    buddhistYear: now.getFullYear() + 543,
    month: String(now.getMonth() + 1).padStart(2, '0'),
    day: String(now.getDate()).padStart(2, '0'),
  };
};

export const generateDocNo = (existingCodes: string[], branchCode: string, docCode: string): string => {
  const { buddhistYear, month, day } = thaiNow();
  const prefix = `${docCode}-${branchCode || 'XX'}-${buddhistYear}-${month}-${day}-`;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const used = new Set(existingCodes.filter(Boolean));
  const seqs = existingCodes
    .map((code) => { const m = code.match(new RegExp(`^${escaped}(\\d+)$`)); return m ? Number(m[1]) : 0; })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (seqs.length ? Math.max(...seqs) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) { nextSeq += 1; candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`; }
  return candidate;
};

export const fetchDocNoByPurpose = async (
  purpose: string,
  existingCodes: string[],
  branchCode: string,
): Promise<string | null> => {
  try {
    const prefix = await docSetDocumentPrefixAPI.getByPurpose(purpose);
    return generateDocNo(existingCodes, branchCode, prefix.doc_code);
  } catch {
    Alert.error('ไม่พบ Prefix', `กรุณาตั้งค่า prefix สำหรับ "${purpose}" ใน Prefix Doc OS ก่อนสร้างเอกสาร`);
    return null;
  }
};
