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
const THAI_MONTH = String.raw`ม\.?ค\.?|ก\.?พ\.?|มี\.?ค\.?|เม\.?ย\.?|พ\.?ค\.?|มิ\.?ย\.?|ก\.?ค\.?|ส\.?ค\.?|ก\.?ย\.?|ต\.?ค\.?|พ\.?ย\.?|ธ\.?ค\.?`;
const ENG_MONTH  = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';

// Thai vowel characters (สระ) - ใช้ validate ว่าชื่อไม่ขาดสระ
const THAI_VOWELS = /[\u0E30-\u0E39\u0E40-\u0E4E]/;

// Helper to normalize Thai strings for robust matching by stripping vowels and tone marks
const normalizeForMatching = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[\u0E30-\u0E3A\u0E40-\u0E4E]/g, '') // Strip all Thai vowels and tone marks
    .replace(/[^a-z0-9\u0E01-\u0E2E]/g, '')       // Keep English, digits, and Thai base consonants
    .trim();
};

// ============================================================
// Individual Parsers (แต่ละ field)
// ============================================================

/**
 * Step 1: เลขประจำตัวประชาชน (13 หลัก)
 * Format: X-XXXX-XXXXX-XX-X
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
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  // 1. Try to find the line directly above the English name
  const engNameIdx = lines.findIndex(l => /Name|Last|First/i.test(l));
  let potentialLine = '';
  if (engNameIdx > 0) {
    potentialLine = lines[engNameIdx - 1] || '';
  }

  // If we couldn't find the English Name line, search for a line containing name labels
  if (!potentialLine) {
    const nameLine = lines.find(l => /ชื่อตัว|ชื่อสกุล|ชื่อตัวและชื่อสกุล|ข้อตัว|ข็อตัว/i.test(l));
    if (nameLine) {
      potentialLine = nameLine;
    }
  }

  if (potentialLine) {
    // Strip the label prefixes (with common typos)
    let cleaned = potentialLine
      .replace(/^(?:ชื่อตัวและชื่อสกุล|ชื่อตัวเละชื่อสกุล|ชื่อตัวเเละชื่อสกุล|ชื่อตัว|ชื่อสกุล|ข้อตัวและชื่อสกุล|ขอตัวและชื่อสกุล|ข็อตัวและชื่อสกุล|ชือตัวและชื่อสกุล|ขือตัวและชื่อสกุล)\s*/i, '')
      .replace(/^[=:\-\s]+/, '')
      .trim();
      
    // Clean Thai characters
    cleaned = cleanThaiString(cleaned);
    if (cleaned.length > 3) {
      return cleaned;
    }
  }

  // Fallback to title-based regex search
  const allMatches = [...text.matchAll(/(นาย|นาง|นางสาว|นย|นง|นงสาว|น\.ส\.)\s*([\u0E00-\u0E7F][\u0E00-\u0E7F\s]*)/g)];
  const matches = allMatches.filter(m => m.index !== undefined && m.index < text.length * 0.7);
  if (matches.length > 0 && matches[0]) {
    let fullName = cleanThaiString(`${matches[0][1]} ${matches[0][2]}`);
    if (fullName.length > 3) return fullName;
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

function extractDateFromLabel(text: string, labelRegex: RegExp, searchWindow = [-1, 0, 1]): { day: string, month: string, year: number } | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const labelIdx = lines.findIndex(l => labelRegex.test(l));
  if (labelIdx === -1) return null;

  for (const offset of searchWindow) {
    const idx = labelIdx + offset;
    if (idx >= 0 && idx < lines.length) {
      const lineText = lines[idx];
      
      // 1. Try Thai date format first: D (month) YYYY
      const thaiMatch = new RegExp(String.raw`(\d{1,2})\s*(${THAI_MONTH})\s*(\d{4})`, 'i').exec(lineText);
      if (thaiMatch && !/[a-zA-Z]/.test(thaiMatch[2])) {
        return {
          day: thaiMatch[1],
          month: thaiMatch[2],
          year: Number.parseInt(thaiMatch[3]),
        };
      }

      // 2. Try English date format: D Mon. YYYY
      const engMatch = new RegExp(String.raw`(\d{1,2})\s+(${ENG_MONTH})\.?\s*(\d{4})`, 'i').exec(lineText);
      if (engMatch) {
        const enMonth = engMatch[2];
        const thMonth = EN_MONTHS[enMonth.substring(0, 3)] || EN_MONTHS[enMonth] || enMonth;
        const thYear = Number.parseInt(engMatch[3]) + 543;
        return {
          day: engMatch[1],
          month: thMonth,
          year: thYear,
        };
      }
    }
  }
  return null;
}

/**
 * Step 5: เกิดวันที่ (ภาษาไทย)
 * Format: D ม.ค. YYYY
 */
function parseThaiDob(text: string): string | null {
  // 1. Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /เกิดวันที่|Birth|เกิด/i, [0, 1]);
  if (labelDob) return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;

  // Fallback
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
  // 1. Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /Date of Birth/i, [0, 1]);
  if (labelDob) return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;

  // Fallback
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
  const KNOWN_RELIGIONS = ['พุทธ', 'คริสต์', 'อิสลาม', 'พราหมณ์', 'ซิกข์', 'ฮินดู', 'ไม่มี'];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  // Find the line containing the religion label (handle common OCR typos for ศาสนา)
  const relLineIdx = lines.findIndex(l => /ศาสนา|ศาธนา|ศาสน|ศาลนา|ศาสนาย/i.test(l));
  if (relLineIdx >= 0) {
    const line = lines[relLineIdx] || '';
    // Extract everything after the label
    const afterLabelMatch = /(?:ศาสนา|ศาธนา|ศาสน|ศาลนา|ศาสนาย)\s*(.*)/i.exec(line);
    const afterText = afterLabelMatch?.[1] || '';

    // Normalize and check if it matches any known religion (corrects "พทธ" to "พุทธ")
    const normAfter = normalizeForMatching(afterText);
    for (const rel of KNOWN_RELIGIONS) {
      if (normAfter.includes(normalizeForMatching(rel))) {
        return rel;
      }
    }

    // Clean it and return if it is a valid Thai word and doesn't contain digits/symbols
    const cleaned = cleanThaiString(afterText);
    if (cleaned.length >= 2) return cleaned;
  }

  // Fallback to global search only if label is not found
  for (const rel of KNOWN_RELIGIONS) {
    const normRel = normalizeForMatching(rel);
    if (normalizeForMatching(text).includes(normRel)) return rel;
  }

  return null;
}

/**
 * Step 8: ที่อยู่ (เลขที่ หมู่ ตำบล อำเภอ จังหวัด ถนน)
 */
function parseAddress(text: string): string | null {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    // ถ้าเจอคำว่า ที่อยู่ หรือ ตัวเลขนำหน้าตามด้วยคำว่า หมู่ หรือเจอ ต. อ. จ.
    if (/(ที่อยู่|ทอยู|ทอยู่)/.test(line) || /^\d+[\d/]*\s*หมู่/.test(line) || /(ต\.|อ\.|จ\.|ตำบล|อำเภอ|จังหวัด)/.test(line)) {
      let addr = line.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      
      // ควบรวมบรรทัดถัดไป 1-2 บรรทัด (ถ้าบรรทัดนั้นไม่ใช่วันที่)
      for (let j = 1; j <= 2; j++) {
        const nextLine = lines[i + j];
        if (nextLine && nextLine.trim().length > 3 && !/^\d{1,2}\s/.test(nextLine.trim()) && !/ออกบัตร|Issue|ศาสนา|Birth/i.test(nextLine)) {
          addr += ' ' + nextLine.trim();
        } else {
          break;
        }
      }
      
      // Aggressive Whitelist: อนุญาตเฉพาะ ก-ฮ, สระ, วรรณยุกต์, ตัวเลข 0-9, / (ทับ), . (จุด), - (ขีดกลาง), และเว้นวรรค
      addr = addr.replace(/[^\u0E01-\u0E4C0-9\s/.-]/g, ' ');
      addr = addr.replace(/\s\.\s/g, ' '); 
      
      // ตัดข้อมูลวันที่ที่อาจเหมารวมมา
      addr = addr.replace(/\s*[.\-"']*\s*\d{1,2}\s+[^\s]+\s+(?:25\d{2}|20\d{2}).*$/, '');
      
      // ตัดขยะที่อยู่ "หลัง" ชื่อจังหวัด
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

    // 3. ลบปีที่ซ้ำกัน
    const uniqueDates: { day: string, month: string, year: number }[] = [];
    const seenYears = new Set<number>();
    
    for (const d of dates) {
        if (!seenYears.has(d.year)) {
            seenYears.add(d.year);
            uniqueDates.push(d);
        }
    }

    // 4. เรียงตามปีจากน้อยไปมาก
    return uniqueDates.sort((a, b) => a.year - b.year);
}

function parseIssueDate(text: string): string | null {
    // 1. Try label-based extraction first
    const labelDob = extractDateFromLabel(text, /วันออกบัตร|ออกบัตร|Date of Issue|Issue/i, [-1, 0, 1]);
    if (labelDob) return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;

    // Fallback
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
    // 1. Try label-based extraction first
    const labelDob = extractDateFromLabel(text, /วันบัตรหมดอายุ|หมดอายุ|Date of Expiry|Expiry/i, [-1, 0, 1]);
    if (labelDob) return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;

    // Fallback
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
  
  // Find the line index of "เจ้าพนักงานออกบัตร" (handle common OCR typos, ensuring we do not match "วันออกบัตร")
  const labelIdx = lines.findIndex(l => 
    /พ[นัิ]กงาน|พนกงาน/i.test(l) || 
    (/ออก[บนำ]ตร|ออกบ/i.test(l) && !/วัน|date/i.test(l))
  );
  
  if (labelIdx >= 0) {
    // 1. Check the same line first
    const sameLine = lines[labelIdx] || '';
    const mSameParen = /\(([^)]+)/.exec(sameLine);
    if (mSameParen?.[1]) {
      const cleaned = cleanThaiString(mSameParen[1]);
      if (cleaned.length > 3) return cleaned;
    }
    const mSameTitle = /(นาย|นาง|นางสาว)\s*([^\s\n)]+)\s*([^\s\n)]*)/.exec(sameLine);
    if (mSameTitle) {
      const cleaned = cleanThaiString(mSameTitle[0]);
      if (cleaned.length > 3) return cleaned;
    }

    // 2. Check the line directly ABOVE
    if (labelIdx > 0) {
      const prevLine = lines[labelIdx - 1] || '';
      const mPrevParen = /\(([^)]+)/.exec(prevLine);
      if (mPrevParen?.[1]) {
        const cleaned = cleanThaiString(mPrevParen[1]);
        if (cleaned.length > 3) return cleaned;
      }
      
      const mPrevTitle = /(นาย|นาง|นางสาว)\s*([^\s\n)]+)\s*([^\s\n)]*)/.exec(prevLine);
      if (mPrevTitle) {
        const cleaned = cleanThaiString(mPrevTitle[0]);
        if (cleaned.length > 3) return cleaned;
      }
    }

    // 3. Check 2 lines ABOVE
    if (labelIdx > 1) {
      const prev2Line = lines[labelIdx - 2] || '';
      const mPrev2Paren = /\(([^)]+)/.exec(prev2Line);
      if (mPrev2Paren?.[1]) {
        const cleaned = cleanThaiString(mPrev2Paren[1]);
        if (cleaned.length > 3) return cleaned;
      }
      
      const mPrev2Title = /(นาย|นาง|นางสาว)\s*([^\s\n)]+)\s*([^\s\n)]*)/.exec(prev2Line);
      if (mPrev2Title) {
        const cleaned = cleanThaiString(mPrev2Title[0]);
        if (cleaned.length > 3) return cleaned;
      }
    }
  }

  // Fallback 1: Scan bottom lines upwards for any name starting with a title
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 6); i--) {
    const line = lines[i];
    if (/(นาย|นาง|นางสาว|ด\.ช\.|ด\.ญ\.)/i.test(line)) {
      const mParen = /\(([^)]+)/.exec(line);
      const targetText = mParen?.[1] || line;
      const cleaned = cleanThaiString(targetText);
      if (cleaned.length > 3 && cleaned.length < 25) {
        return cleaned;
      }
    }
  }

  // Fallback 2: search the bottom 45% of text globally for name patterns
  const bottomHalf = text.slice(Math.floor(text.length * 0.5));
  const parenMatches = [...bottomHalf.matchAll(/\((นาย|นาง|นางสาว|ด\.ช\.|ด\.ญ\.)?([^)]+)\)/g)];
  if (parenMatches.length > 0) {
    const lastMatch = parenMatches[parenMatches.length - 1];
    if (lastMatch?.[2]) {
      const name = cleanThaiString(lastMatch[1] ? lastMatch[1] + lastMatch[2] : lastMatch[2]);
      if (name.length >= 4) return name;
    }
  }

  const nameMatches = [...bottomHalf.matchAll(/(นาย|นาง|นางสาว)\s*([^\s\n)]+)\s*([^\s\n)]*)/g)];
  if (nameMatches.length > 0) {
    const lastMatch = nameMatches[nameMatches.length - 1];
    if (lastMatch) {
      const name = cleanThaiString(lastMatch[0]);
      if (name.length >= 4) return name;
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
