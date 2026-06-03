/**
 * Thai National ID Card - OCR Parser
 * แยก parse แต่ละ field ทีละ step ตามลำดับที่ปรากฏบนบัตร
 */

// ============================================================
// Types
// ============================================================

export interface ScanStep {
  id: string;
  label: string;      // ชื่อ field ภาษาไทย (ตามที่พิมพ์บนบัตร)
  labelEn: string;    // ชื่อ field ภาษาอังกฤษ
  parse: (text: string) => string | null;
}

export interface ScanResult {
  step: ScanStep;
  value: string | null;  // null = ไม่พบ
  isFound: boolean;
}

// ============================================================
// Constants: Thai months ตามที่พิมพ์บนบัตร
// ============================================================
// ============================================================
// Constants: Thai months ตามที่พิมพ์บนบัตร
// ============================================================
const THAI_MONTH = String.raw`ม\.?ค\.?|ก\.?พ\.?|มี\.?ค\.?|เม\.?ย\.?|พ\.?ค\.?|มิ\.?ย\.?|ก\.?ค\.?|ส\.?ค\.?|ก\.?ย\.?|ต\.?ค\.?|พ\.?ย\.?|ธ\.?ค\.?`;
const ENG_MONTH  = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';

// Thai vowel characters (สระ) - ใช้ validate ว่าชื่อไม่ขาดสระ
const THAI_VOWELS = /[\u0E30-\u0E39\u0E40-\u0E4E]/;

// ============================================================
// Individual Parsers (แต่ละ field)
// ============================================================

/**
 * Step 1: เลขประจำตัวประชาชน (13 หลัก)
 * Format: X-XXXX-XXXXX-XX-X
 * 
 */
function parseIdNumber(text: string): string | null {
  const clean = text.replace(/\s+/g, '');
  const match = /\d{13}/.exec(clean);
  if (!match) return null;
  const id = match[0];
  return `${id[0]}-${id.slice(1, 5)}-${id.slice(5, 10)}-${id.slice(10, 12)}-${id[12]}`;
}

/**
 * Utilities for cleaning OCR artifacts
 */
function cleanThaiString(str: string): string {
  if (!str) return '';
  // Aggressive Whitelist: อนุญาตเฉพาะอักษรไทย (ก-ฮ, สระ, วรรณยุกต์) และเว้นวรรค
  // ตัดเลขไทย (๐-๙) ตัวเลขอารบิก ภาษาอังกฤษ และอักขระพิเศษทุกชนิดทิ้ง (ขยะโฮโลแกรม)
  let cleaned = str.replace(/[^\u0E01-\u0E4C\s]/g, '');
  
  // ดึงสระที่ลอยอยู่ให้ติดกับพยัญชนะก่อนหน้า
  cleaned = cleaned.replace(/\s+([\u0E30-\u0E4C])/g, '$1');

  // ยุบช่องว่างที่ซ้ำซ้อนให้เหลือแค่ 1 ช่อง
  cleaned = cleaned.replace(/\s{2,}/g, ' ');
  
  return cleaned.trim();
}

/**
 * Step 2: ชื่อตัวและชื่อสกุล (ภาษาไทย)
 * ต้องมีคำนำหน้า (นาย/นาง/นางสาว) + ตัวอักษรไทย + สระห้ามขาด
 */
function parseThaiName(text: string): string | null {
  // กวาดหา "นาย/นาง/นางสาว" ทั้งหมดในบัตร
  const allMatches = [...text.matchAll(/(?:ชื่อตัวและชื่อสกุล)?\s*(นาย|นาง|นางสาว)\s*([\u0E00-\u0E7F][\u0E00-\u0E7F\s]*)/g)];
  
  // ตัดชื่อเจ้าพนักงานออกบัตรทิ้ง (ชื่อเจ้าพนักงานมักจะอยู่ 30% สุดท้ายของข้อความ)
  const matches = allMatches.filter(m => m.index !== undefined && m.index < text.length * 0.7);

  if (matches.length > 0 && matches[0]) {
    let fullName = cleanThaiString(`${matches[0][1]} ${matches[0][2]}`);
    if (THAI_VOWELS.test(fullName)) return fullName;
  }

  // Fallback 1: ถ้าหาคำนำหน้าไม่เจอ ให้ดึงข้อความหลัง "ชื่อตัวและชื่อสกุล" มาเลย
  const fallbackMatch = /ชื่อตัวและชื่อสกุล\s*([^\n]+)/.exec(text);
  if (fallbackMatch?.[1]) {
    let fullName = cleanThaiString(fallbackMatch[1]);
    if (fullName.length > 3) return fullName;
  }

  // Fallback 2: ชื่อไทยมักจะอยู่บรรทัดก่อนหน้า "Name" ภาษาอังกฤษเสมอ
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const engNameIdx = lines.findIndex(l => /Name|Last|First/i.test(l));
  if (engNameIdx > 0) {
    let potentialName = cleanThaiString(lines[engNameIdx - 1] || '');
    if (potentialName.length > 3 && THAI_VOWELS.test(potentialName)) return potentialName;
  }

  return null;
}

/**
 * Step 3: Name (ภาษาอังกฤษ) — คำนำหน้า + ชื่อ
 */
function parseEngName(text: string): string | null {
  const match = /(?:Name\s+)?(Mr\.|Mrs\.|Miss|Ms\.)\s+([a-z]+)/i.exec(text);
  if (!match?.[1] || !match?.[2]) return null;
  return `${match[1]} ${match[2]}`;
}

/**
 * Step 4: Last name (นามสกุลภาษาอังกฤษ)
 */
function parseEngLastName(text: string): string | null {
  const match = /Last\s*name\s+([a-z]+)/i.exec(text);
  if (!match?.[1]) return null;
  return match[1].trim();
}

/**
 * Step 5: เกิดวันที่ (ภาษาไทย)
 * Format: D ม.ค. YYYY
 */
function parseThaiDob(text: string): string | null {
  // หา pattern วันที่แบบไทยทั้งหมดในบัตร วันเกิดจะอยู่บนสุดเสมอ (ตัวแรก)
  const pattern = new RegExp(String.raw`(\d{1,2})\s*(${THAI_MONTH})\s*(\d{4})`, 'g');
  const dates = [...text.matchAll(pattern)];
  if (dates.length > 0) {
    // ปีเกิดจะน้อยที่สุดเสมอ
    const sorted = [...dates].sort((a, b) => Number.parseInt(a[3] || '0') - Number.parseInt(b[3] || '0'));
    const match = sorted[0];
    if (match?.[1] && match?.[2] && match?.[3]) return `${match[1]} ${match[2]} ${match[3]}`;
  }
  return null;
}

/**
 * Step 6: Date of Birth (ภาษาอังกฤษ)
 * Format: D Mon. YYYY
 */
function parseEngDob(text: string): string | null {
  const engPattern = new RegExp(String.raw`(\d{1,2})\s+(${ENG_MONTH})\.?\s*(\d{4})`, 'gi');
  const engDates = [...text.matchAll(engPattern)];
  if (engDates.length > 0) {
    // วันเกิดคือปีที่น้อยที่สุดเสมอ
    const sorted = [...engDates].sort((a, b) => Number.parseInt(a[3] || '0') - Number.parseInt(b[3] || '0'));
    const match = sorted[0];
    if (match?.[1] && match?.[2] && match?.[3]) return `${match[1]} ${match[2]}. ${match[3]}`;
  }
  return null;
}

/**
 * Step 7: ศาสนา
 */
function parseReligion(text: string): string | null {
  // พยายามหาคำว่า ศาสนา แล้วดึงข้อความที่อยู่ติดกันหรือเว้นวรรค
  const lineMatch = /ศาสนา\s*([^\n]+)/.exec(text);
  if (lineMatch?.[1]) {
    let rel = lineMatch[1].replace(/[a-zA-Z=:\-|."']/g, '').trim();
    if (rel.length >= 2) return rel.split(/\s+/)[0] || null; 
  }
  
  // กรณีพิมพ์ติดกัน เช่น "ศาสนาพุทธ" (ไม่มีเว้นวรรค)
  const attachedMatch = /ศาสนา([ก-ฮ]+)/.exec(text);
  if (attachedMatch?.[1] && attachedMatch[1].length >= 2) {
      return attachedMatch[1] || null;
  }

  // ถ้าไม่เจอในบรรทัดเดียวกัน ให้ใช้วิธีผ่าคำ (Split Words) แล้วหาคำที่อยู่ถัดจากคำว่า ศาสนา
  const words = text.split(/\s+/);
  const relIdx = words.findIndex(w => w.includes('ศาสนา'));
  if (relIdx >= 0) {
      // ค้นหาคำถัดไป 1-3 คำ ที่ไม่ใช่ตัวเลข ไม่ใช่ภาษาอังกฤษ และยาวพอ
      for (let i = 1; i <= 3; i++) {
          const nextWord = words[relIdx + i];
          if (nextWord && !/\d/.test(nextWord) && !/[a-zA-Z]/.test(nextWord)) {
              const cleanWord = nextWord.replace(/[=:\-|."']/g, '');
              if (cleanWord.length >= 2) return cleanWord;
          }
      }
  }

  return null;
}

/**
 * Step 8: ที่อยู่ (เลขที่ หมู่ ตำบล อำเภอ จังหวัด ถนน)
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
function parseAddress(text: string): string | null {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    // ถ้าเจอคำว่า ที่อยู่ หรือ ตัวเลขนำหน้าตามด้วยคำว่า หมู่ หรือเจอ ต. อ. จ.
    // eslint-disable-next-line regexp/no-super-linear-backtracking, regexp/no-misleading-capturing-group
    if (/(ที่อยู่|ทอยู|ทอยู่)/.test(line) || /^\d+[\d/]*\s*หมู่/.test(line) || /(ต\.|อ\.|จ\.|ตำบล|อำเภอ|จังหวัด)/.test(line)) {
      let addr = line.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      
      // ควบรวมบรรทัดถัดไป 1-2 บรรทัด (ถ้าบรรทัดนั้นไม่ใช่วันที่)
      for (let j = 1; j <= 2; j++) {
        const nextLine = lines[i + j];
        // หยุดถ้าบรรทัดถัดไปขึ้นต้นด้วยตัวเลข (มักจะเป็นวันที่ออกบัตร) หรือมีคำเฉพาะ
        if (nextLine && nextLine.trim().length > 3 && !/^\d{1,2}\s/.test(nextLine.trim()) && !/ออกบัตร|Issue|ศาสนา|Birth/i.test(nextLine)) {
          addr += ' ' + nextLine.trim();
        } else {
          break;
        }
      }
      
      // Aggressive Whitelist: อนุญาตเฉพาะ ก-ฮ, สระ, วรรณยุกต์, ตัวเลข 0-9, / (ทับ), . (จุด), - (ขีดกลาง), และเว้นวรรค!
      // พวกลายน้ำ โฮโลแกรม เลขไทย ขอม ภาษาอังกฤษ จะถูกสับทิ้งหมดที่บรรทัดนี้
      addr = addr.replace(/[^\u0E01-\u0E4C0-9\s/.-]/g, ' ');
      addr = addr.replace(/\s\.\s/g, ' '); 
      
      // ตัดข้อมูลวันที่ที่อาจเหมารวมมา
      addr = addr.replace(/\s*[.\-"']*\s*\d{1,2}\s+[^\s]+\s+(?:25\d{2}|20\d{2}).*$/, '');
      
      // ตัดขยะที่อยู่ "หลัง" ชื่อจังหวัด (รองรับกรณี 'จ.' 'จ ' หรือ 'จังหวัด')
      const provMatch = /(จ\.|จังหวัด|จ\s)\s*([ก-ฮ]+)/.exec(addr);
      if (provMatch) {
          const provEndIdx = addr.indexOf(provMatch[0]) + provMatch[0].length;
          addr = addr.substring(0, provEndIdx);
      }

      addr = addr.replace(/[.\-"']+\s*$/, '');
      addr = addr.replace(/\s+/g, ' ').trim();
      
      if (addr.length > 10) return addr;
    }
  }

  // Fallback: ที่อยู่มักจะอยู่ 1-2 บรรทัดก่อนคำว่า "วันออกบัตร" หรือ "Date of Issue"
  const cleanLines = lines.map(l => l.trim()).filter(l => l.length > 0);
  const issueIdx = cleanLines.findIndex(l => /ออกบัตร|Issue/i.test(l));
  if (issueIdx >= 2) {
      let addr = cleanLines[issueIdx - 2] + ' ' + cleanLines[issueIdx - 1];
      addr = addr.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      // เช็คว่าไม่ใช่บรรทัดของศาสนาหรือวันเกิด
      if (addr.length > 10 && !/ศาสนา|พุทธ|คริสต์|อิสลาม|เกิดวันที่|Birth/i.test(addr)) {
          return addr;
      }
  }

  return null;
}

const EN_MONTHS: Record<string, string> = {
    'Jan': 'ม.ค.', 'Feb': 'ก.พ.', 'Mar': 'มี.ค.', 'Apr': 'เม.ย.', 'May': 'พ.ค.', 'Jun': 'มิ.ย.',
    'Jul': 'ก.ค.', 'Aug': 'ส.ค.', 'Sep': 'ก.ย.', 'Oct': 'ต.ค.', 'Nov': 'พ.ย.', 'Dec': 'ธ.ค.',
    'January': 'ม.ค.', 'February': 'ก.พ.', 'March': 'มี.ค.', 'April': 'เม.ย.', 'August': 'ส.ค.', 'September': 'ก.ย.', 'October': 'ต.ค.', 'November': 'พ.ย.', 'December': 'ธ.ค.'
};

function extractAllThaiDates(text: string): { day: string, month: string, year: number }[] {
    const dates: { day: string, month: string, year: number }[] = [];
    
    // 1. กวาดหาวันที่ภาษาไทย
    const thaiMatches = [...text.matchAll(/(\d{1,2})\s+([^\s\d]+)\s+(\d{4})/g)].filter(m => !/[a-zA-Z]/.test(m[2] || ''));
    for (const m of thaiMatches) {
        if (m[1] && m[2] && m[3]) {
            dates.push({ day: m[1], month: m[2], year: Number.parseInt(m[3]) });
        }
    }

    // 2. กวาดหาวันที่ภาษาอังกฤษ แล้วแปลงเป็นไทย
    const engMatches = [...text.matchAll(/(\d{1,2})\s+([A-Za-z]+)[.,]?\s+(\d{4})/g)];
    for (const m of engMatches) {
        if (m[1] && m[2] && m[3]) {
            const enMonth = m[2];
            const thMonth = EN_MONTHS[enMonth.substring(0, 3)] || EN_MONTHS[enMonth] || enMonth;
            const thYear = Number.parseInt(m[3]) + 543;
            dates.push({ day: m[1], month: thMonth, year: thYear });
        }
    }

    // 3. ลบปีที่ซ้ำกัน (Deduplicate by year) 
    // ช่วยแก้ปัญหา AI อ่านวันเกิดซ้ำ 2 รอบ (เช่นอ่านจากภาษาไทยรอบนึง อังกฤษรอบนึง)
    const uniqueDates: { day: string, month: string, year: number }[] = [];
    const seenYears = new Set<number>();
    
    for (const d of dates) {
        if (!seenYears.has(d.year)) {
            seenYears.add(d.year);
            uniqueDates.push(d);
        }
    }

    // 4. เรียงตามปีจากน้อยไปมาก (วันเกิด -> ออกบัตร -> หมดอายุ)
    return uniqueDates.sort((a, b) => a.year - b.year);
}

/**
 * Step 9: วันออกบัตร (Date of Issue)
 */
function parseIssueDate(text: string): string | null {
    const sortedDates = extractAllThaiDates(text);
    if (sortedDates.length >= 3) {
        const d = sortedDates[1];
        if (d) return `${d.day} ${d.month} ${d.year}`;
    } else if (sortedDates.length === 2) {
        const currentYearThai = new Date().getFullYear() + 543;
        const d = sortedDates[1];
        if (d && d.year <= currentYearThai) return `${d.day} ${d.month} ${d.year}`;
    }
    return null;
}

/**
 * Step 10: วันบัตรหมดอายุ (Date of Expiry)
 */
function parseExpiryDate(text: string): string | null {
    const sortedDates = extractAllThaiDates(text);
    if (sortedDates.length >= 3) {
        const d = sortedDates[sortedDates.length - 1];
        if (d) return `${d.day} ${d.month} ${d.year}`;
    } else if (sortedDates.length === 2) {
        const currentYearThai = new Date().getFullYear() + 543;
        const d = sortedDates[1];
        if (d && d.year > currentYearThai) return `${d.day} ${d.month} ${d.year}`;
    }
    return null;
}

/**
 * Step 11: เจ้าพนักงานออกบัตร (Issuer)
 */
function parseIssuer(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  // หาบรรทัดที่เขียนว่า "เจ้าพนักงานออกบัตร"
  const issuerLabelIdx = lines.findIndex(l => /เจ้าพนักงาน/i.test(l));
  if (issuerLabelIdx > 0) {
      const nameLine = lines[issuerLabelIdx - 1];
      if (nameLine) {
          // ดึงข้อความในวงเล็บก่อน (พบบ่อย)
          const m = /\(([^)]+)/.exec(nameLine);
          if (m?.[1] && m[1].length > 3) return cleanThaiString(m[1]);
          
          // ถ้าไม่มีวงเล็บ เอาทั้งบรรทัดมาลบตัวเลข/อังกฤษทิ้ง แล้วส่งไปเลย
          const rawName = nameLine.replace(/[a-zA-Z0-9()_=]/g, '').trim();
          if (rawName.length > 3) return cleanThaiString(rawName);
      }
  }

  // Fallback: กวาดดู 5 บรรทัดสุดท้ายหาวงเล็บ
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 5); i--) {
    const line = lines[i];
    if (!line) continue;
    // อนุโลมถ้าหาเจอแต่วงเล็บเปิด
    const parenMatch = /\(([^)]+)/.exec(line);
    if (parenMatch?.[1] && parenMatch[1].length > 3) {
      const issuer = parenMatch[1].trim();
      if (!/\d/.test(issuer) && issuer.length < 30) {
        return cleanThaiString(issuer);
      }
    }
  }
  return null;
}

// ============================================================
// SCAN STEPS — ลำดับการสแกนตามบัตร
// ============================================================
export const SCAN_STEPS: ScanStep[] = [
  {
    id: 'idNumber',
    label: 'เลขประจำตัวประชาชน',
    labelEn: 'Identification Number',
    parse: parseIdNumber,
  },
  {
    id: 'thaiName',
    label: 'ชื่อตัวและชื่อสกุล (ไทย)',
    labelEn: 'Thai Name',
    parse: parseThaiName,
  },
  {
    id: 'engName',
    label: 'Name (ชื่อภาษาอังกฤษ)',
    labelEn: 'English Name',
    parse: parseEngName,
  },
  {
    id: 'engLastName',
    label: 'Last name (นามสกุลภาษาอังกฤษ)',
    labelEn: 'Last Name',
    parse: parseEngLastName,
  },
  {
    id: 'thaiDob',
    label: 'เกิดวันที่',
    labelEn: 'Thai Date of Birth',
    parse: parseThaiDob,
  },
  {
    id: 'engDob',
    label: 'Date of Birth',
    labelEn: 'English Date of Birth',
    parse: parseEngDob,
  },
  {
    id: 'religion',
    label: 'ศาสนา',
    labelEn: 'Religion',
    parse: parseReligion,
  },
  {
    id: 'address',
    label: 'ที่อยู่',
    labelEn: 'Address',
    parse: parseAddress,
  },
  {
    id: 'issueDate',
    label: 'วันออกบัตร',
    labelEn: 'Date of Issue',
    parse: parseIssueDate,
  },
  {
    id: 'expiryDate',
    label: 'วันบัตรหมดอายุ',
    labelEn: 'Date of Expiry',
    parse: parseExpiryDate,
  },
  {
    id: 'issuer',
    label: 'เจ้าพนักงานออกบัตร',
    labelEn: 'Issuer',
    parse: parseIssuer,
  },
];

// ============================================================
// Main function: สแกนทั้งหมดและคืนผลทุก step
// ============================================================
export function parseAllSteps(rawText: string): ScanResult[] {
  return SCAN_STEPS.map((step) => {
    const value = step.parse(rawText);
    return {
      step,
      value,
      isFound: value !== null && value.trim().length > 0,
    };
  });
}
