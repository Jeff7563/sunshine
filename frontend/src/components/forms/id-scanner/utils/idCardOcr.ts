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
const THAI_MONTH = String.raw`ม\.?ค\.?|ก\.?พ\.?|มี\.?ค\.?|เม\.?ย\.?|พ\.?ค\.?|มิ\.?ย\.?|ม\.?ย\.?|ก\.?ค\.?|ส\.?ค\.?|ก\.?ย\.?|ต\.?ค\.?|พ\.?ย\.?|ธ\.?ค\.?`;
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
    const nameLine = lines.find(l => /ชื่อตัว|ชื่อสกุล|ชื่อตัวและชื่อสกุล|ข้อตัว|ข็อตัว|ชือตัว/i.test(l));
    if (nameLine) {
      potentialLine = nameLine;
    }
  }

  // Title prefix regex (search from left to right)
  const prefixRegex = /(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง[\u0E30-\u0E4C]*ส[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ว|พล\s*\.\s*ต|พ\.ต|ร\s*\.\s*ต|ด\.ต|น\s*\.?\s*ส\s*\.?|นย|นง|นงสาว|น\.ส\.|(?:\s|^)น(?:\s|\.|$))/;

  if (potentialLine) {
    const titleMatch = prefixRegex.exec(potentialLine);
    let cleaned = potentialLine;
    if (titleMatch) {
      // Slice directly starting from the title prefix
      cleaned = potentialLine.substring(titleMatch.index);
    } else {
      // Fallback: aggressively remove name labels and typos
      cleaned = potentialLine
        .replace(/.*?(?:ชื่อ|ข้อ|ข็อ|ชือ|ขือ)\s*(?:ตัว)\s*(?:และ|เละ|เเละ)?\s*(?:ชื่อ|ชือ)?\s*(?:สกุล)\s*/gi, '')
        .replace(/.*?(?:ชื่อ|ข้อ|ข็อ|ชือ|ขือ)\s*(?:ตัว|สกุล)\s*/gi, '')
        .replace(/^[=:\-\s]+/, '')
        .trim();
    }
      
    // Clean Thai characters
    cleaned = cleanThaiString(cleaned);
    if (cleaned.length > 3) {
      return cleaned;
    }
  }

  // Fallback to title-based regex search
  const fallbackRegex = /(?:^|[^A-Za-z\u0E00-\u0E7F])(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|นย|นง|นงสาว|น\.ส\.|น\b|น\.)\s*([\u0E00-\u0E7F][\u0E00-\u0E7F\s]*)/g;
  const allMatches = [...text.matchAll(fallbackRegex)];
  const matches = allMatches.filter(m => m.index !== undefined && m.index < text.length * 0.7);
  if (matches.length > 0 && matches[0]) {
    let fullName = cleanThaiString(`${matches[0][1]} ${matches[0][2]}`);
    if (fullName.length > 3) return fullName;
  }

  return null;
}

function parseEngName(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const nameLine = lines.find(l => /Name\s+/i.test(l));
  if (nameLine) {
    const match = /(?:Name\s+)?(Mr\.?|Mrs\.?|Miss|Ms\.?)\s+([A-Za-z]+)/i.exec(nameLine);
    if (match) {
      const title = match[1].toLowerCase().startsWith('mr') ? 'Mr.' : 
                    match[1].toLowerCase().startsWith('mrs') ? 'Mrs.' : 
                    match[1].toLowerCase().startsWith('miss') ? 'Miss' : 'Ms.';
      return `${title} ${match[2].trim()}`;
    }
  }
  // Fallback global search
  const match = /\b(Mr\.?|Mrs\.?|Miss|Ms\.?)\s+([A-Za-z]+)/i.exec(text);
  if (match) {
    const title = match[1].toLowerCase().startsWith('mr') ? 'Mr.' : 
                  match[1].toLowerCase().startsWith('mrs') ? 'Mrs.' : 
                  match[1].toLowerCase().startsWith('miss') ? 'Miss' : 'Ms.';
    return `${title} ${match[2].trim()}`;
  }
  return null;
}

function parseEngLastName(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const lastNameLine = lines.find(l => /(Last\s*name|Lastname|Lest\s*name)/i.test(l));
  if (lastNameLine) {
    const match = /(?:Last\s*name|Lastname|Lest\s*name)\s*[:\-=]?\s*([A-Za-z]+)/i.exec(lastNameLine);
    if (match?.[1]) return match[1].trim();
  }
  
  // Fallback: the line directly below the English Name line
  const nameLineIdx = lines.findIndex(l => /Name\s+/i.test(l));
  if (nameLineIdx >= 0 && nameLineIdx < lines.length - 1) {
    const nextLine = lines[nameLineIdx + 1];
    const match = /([A-Za-z]+)$/.exec(nextLine);
    if (match?.[1] && !/Date|Birth|Issue|Expiry/i.test(nextLine)) {
      return match[1].trim();
    }
  }
  return null;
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
        let month = thaiMatch[2].replace(/[.\s]/g, '');
        const monthMapping: Record<string, string> = {
          'มค': 'ม.ค.', 'กพ': 'ก.พ.', 'มีค': 'มี.ค.', 'เมย': 'เม.ย.', 'พค': 'พ.ค.', 'มิย': 'มิ.ย.', 'มย': 'มิ.ย.',
          'กค': 'ก.ค.', 'สค': 'ส.ค.', 'กย': 'ก.ย.', 'ตค': 'ต.ค.', 'พย': 'พ.ย.', 'ธค': 'ธ.ค.'
        };
        const standardMonth = monthMapping[month] || thaiMatch[2];
        return {
          day: thaiMatch[1],
          month: standardMonth,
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
  // Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /เกิดวันที่|Birth|เกิด/i, [0, 1]);
  if (labelDob) return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;

  const dates = getSortedDates(text);
  if (dates.length > 0) {
    return `${dates[0].day} ${dates[0].month} ${dates[0].year}`;
  }
  return null;
}

/**
 * Step 6: Date of Birth (ภาษาอังกฤษ)
 * Format: D Mon. YYYY
 */
function parseEngDob(text: string): string | null {
  // Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /Date of Birth/i, [0, 1]);
  if (labelDob) return formatToEngDate(labelDob.day, labelDob.month, labelDob.year);

  const dates = getSortedDates(text);
  if (dates.length > 0) {
    return formatToEngDate(dates[0].day, dates[0].month, dates[0].year);
  }
  return null;
}

/**
 * Step 7: ศาสนา
 */
function parseReligion(text: string): string | null {
  const cleanText = text.replace(/\s+/g, ' ');
  
  // Look for religion pattern
  const relPattern = /(?:ศาสนา|ศาธนา|ศาสน|ศาลนา|ศาสนาย|คาสนา|สาสนา|ศาสหา)\s*([^\s]+)/i;
  const match = relPattern.exec(cleanText);
  const candidate = match?.[1] || '';

  const checkReligion = (str: string): string | null => {
    if (!str) return null;
    const norm = normalizeForMatching(str);
    if (/พุทธ|พุธ|พทธ|พธ|พท|พุท|พุฒ|พุต|พุน|พธุ|พุทร/.test(str) || /พท|พธ|พทธ|พด|พต|พน/.test(norm)) return 'พุทธ';
    if (/คริสต์|คริส|ครสต|ครส|คริต|คริสติ|คริด/.test(str) || /ครสต|ครส/.test(norm)) return 'คริสต์';
    if (/อิสลาม|อิส|อสลม|อสล|อิสล|อิลลาม/.test(str) || /อสลม|อสล/.test(norm)) return 'อิสลาม';
    if (/พราหมณ์|พราหม|พรหม/.test(str) || /พรหม/.test(norm)) return 'พราหมณ์';
    if (/ซิกข์|ซิก/.test(str) || /ซก/.test(norm)) return 'ซิกข์';
    if (/ฮินดู|ฮนด/.test(str) || /ฮนด/.test(norm)) return 'ฮินดู';
    if (/ไม่มี|ไมม/.test(str) || /ไมม/.test(norm)) return 'ไม่มี';
    return null;
  };

  if (candidate) {
    const found = checkReligion(candidate);
    if (found) return found;
  }

  // Fallback: search globally in text
  const words = cleanText.split(' ');
  for (const w of words) {
    const found = checkReligion(w);
    if (found) return found;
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

    // ถ้าเจอคำว่า ที่อยู่ หรือ ตัวเลขนำหน้าตามด้วยคำว่า หมู่ หรือเจอ ต. อ. จ. (หลีกเลี่ยงการสับสนกับชื่อที่อาจอ่านเจอ "จ.")
    const hasAddressKeywords = 
      /(ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ทียู|ที่ยู่|ทีอยู|ทีอยู่)/.test(line) || 
      /หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ/.test(line) ||
      (/^\d+/.test(line.trim()) && /หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ|จ\.|จังหวัด/.test(line));

    if (hasAddressKeywords) {
      let addr = line.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว|ทียู|ที่ยู่|ทีอยู|ทีอยู่)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      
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

const TH_TO_EN_MONTHS: Record<string, string> = {
  'ม.ค.': 'Jan.', 'ก.พ.': 'Feb.', 'มี.ค.': 'Mar.', 'เม.ย.': 'Apr.', 'พ.ค.': 'May.', 'มิ.ย.': 'Jun.',
  'ก.ค.': 'Jul.', 'ส.ค.': 'Aug.', 'ก.ย.': 'Sep.', 'ต.ค.': 'Oct.', 'พ.ย.': 'Nov.', 'ธ.ค.': 'Dec.'
};

let lastText: string | null = null;
let cachedDates: { day: string, month: string, year: number }[] = [];

function getSortedDates(text: string): { day: string, month: string, year: number }[] {
  if (lastText === text) return cachedDates;
  lastText = text;
  
  const dates: { day: string, month: string, year: number }[] = [];
  
  // 1. Thai dates
  const thaiMatches = [...text.matchAll(/(\d{1,2})\s*([^\s\d]{2,10})\s*(\d{4})/g)];
  for (const m of thaiMatches) {
    const day = m[1];
    let month = m[2].replace(/[.\s]/g, '');
    const monthMapping: Record<string, string> = {
      'มค': 'ม.ค.', 'กพ': 'ก.พ.', 'มีค': 'มี.ค.', 'เมย': 'เม.ย.', 'พค': 'พ.ค.', 'มิย': 'มิ.ย.', 'มย': 'มิ.ย.',
      'กค': 'ก.ค.', 'สค': 'ส.ค.', 'กย': 'ก.ย.', 'ตค': 'ต.ค.', 'พย': 'พ.ย.', 'ธค': 'ธ.ค.'
    };
    month = monthMapping[month] || m[2];
    const year = parseInt(m[3]);
    if (year >= 2400 && year <= 2650) {
      dates.push({ day, month, year });
    } else if (year >= 1900 && year <= 2100) {
      dates.push({ day, month, year: year + 543 });
    }
  }

  // 2. English dates
  const engMatches = [...text.matchAll(/(\d{1,2})\s*([A-Za-z]{3,10})[.,\s]*(\d{4})/gi)];
  for (const m of engMatches) {
    const day = m[1];
    const enMonth = m[2].substring(0, 3).toLowerCase();
    let thMonth = 'ม.ค.';
    for (const [key, val] of Object.entries(EN_MONTHS)) {
      if (key.toLowerCase().startsWith(enMonth)) {
        thMonth = val;
        break;
      }
    }
    const year = parseInt(m[3]);
    if (year >= 1900 && year <= 2100) {
      dates.push({ day, month: thMonth, year: year + 543 });
    } else if (year >= 2400 && year <= 2650) {
      dates.push({ day, month: thMonth, year });
    }
  }

  // Deduplicate by year
  const unique: typeof dates = [];
  const seen = new Set<number>();
  for (const d of dates) {
    if (!seen.has(d.year)) {
      seen.add(d.year);
      unique.push(d);
    }
  }

  cachedDates = unique.sort((a, b) => a.year - b.year);
  return cachedDates;
}

function formatToEngDate(day: string, month: string, year: number): string {
  const enMonth = TH_TO_EN_MONTHS[month] || month;
  const enYear = year - 543;
  return `${day} ${enMonth} ${enYear}`;
}

function parseIssueDate(text: string): string | null {
  // Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /วันออกบัตร|ออกบัตร|Date of Issue|Issue/i, [-1, 0, 1]);
  if (labelDob && labelDob.year < new Date().getFullYear() + 543 + 2) {
    return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;
  }

  // Fallback sorted dates
  const sortedDates = getSortedDates(text);
  const currentYearThai = new Date().getFullYear() + 543;
  if (sortedDates.length >= 3) {
    const d = sortedDates[1];
    if (d) return `${d.day} ${d.month} ${d.year}`;
  } else if (sortedDates.length === 2) {
    const d = sortedDates[1];
    if (d && d.year <= currentYearThai + 1) return `${d.day} ${d.month} ${d.year}`;
  }
  return null;
}

/**
 * Step 10: วันบัตรหมดอายุ (Date of Expiry)
 */
function parseExpiryDate(text: string): string | null {
  // Try label-based extraction first
  const labelDob = extractDateFromLabel(text, /วันบัตรหมดอายุ|หมดอายุ|Date of Expiry|Expiry/i, [-1, 0, 1]);
  if (labelDob && labelDob.year > new Date().getFullYear() + 543 - 2) {
    return `${labelDob.day} ${labelDob.month} ${labelDob.year}`;
  }

  // Fallback sorted dates
  const sortedDates = getSortedDates(text);
  const currentYearThai = new Date().getFullYear() + 543;
  if (sortedDates.length >= 3) {
    const d = sortedDates[sortedDates.length - 1];
    if (d) return `${d.day} ${d.month} ${d.year}`;
  } else if (sortedDates.length === 2) {
    const d = sortedDates[1];
    if (d && d.year > currentYearThai + 1) return `${d.day} ${d.month} ${d.year}`;
  }
  return null;
}

/**
 * Step 11: เจ้าพนักงานออกบัตร (Issuer)
 */
function parseIssuer(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  const cleanIssuerName = (line: string): string | null => {
    const parenMatch = /\(([^)]+)\)/.exec(line);
    let namePart = parenMatch ? parenMatch[1] : line;

    namePart = namePart
      .replace(/เจ้าพนักงานออกบัตร|เจ้าพนักงาน|ออกบัตร|ท้องถิ่น|กรุงเทพมหานคร/g, '')
      .replace(/[()\[\]{}1lI|:\-]/g, '')
      .trim();

    const titleMatch = /(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง[\u0E30-\u0E4C]*ส[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ว|พล\s*\.\s*ต|พ\.ต|ร\s*\.\s*ต|ด\.ต|น\s*\.?\s*ส\s*\.?|นย|นง|นาบ|นาต|นาv)/.exec(namePart);
    if (titleMatch) {
      namePart = namePart.substring(titleMatch.index);
    } else {
      if (!parenMatch) return null;
    }

    const cleaned = cleanThaiString(namePart);
    if (cleaned.length > 3 && cleaned.length < 25) {
      return cleaned;
    }
    return null;
  };

  // Find the line index of "เจ้าพนักงานออกบัตร" (handle common OCR typos, ensuring we do not match "วันออกบัตร")
  const labelIdx = lines.findIndex(l => 
    /พ[นัิ]กงาน|พนกงาน/i.test(l) || 
    (/ออก[บนำ]ตร|ออกบ/i.test(l) && !/วัน|date/i.test(l))
  );
  
  if (labelIdx >= 0) {
    // 1. Check the same line first
    const name = cleanIssuerName(lines[labelIdx] || '');
    if (name) return name;

    // 2. Check the line directly ABOVE
    if (labelIdx > 0) {
      const name = cleanIssuerName(lines[labelIdx - 1] || '');
      if (name) return name;
    }

    // 3. Check 2 lines ABOVE
    if (labelIdx > 1) {
      const name = cleanIssuerName(lines[labelIdx - 2] || '');
      if (name) return name;
    }
  }

  // Fallback 1: Scan bottom lines upwards for any name starting with a title
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 6); i--) {
    const name = cleanIssuerName(lines[i] || '');
    if (name) return name;
  }

  // Fallback 2: search the bottom 45% of text globally for name patterns
  const bottomHalf = text.slice(Math.floor(text.length * 0.5));
  const linesBottom = bottomHalf.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  for (let i = linesBottom.length - 1; i >= 0; i--) {
    const name = cleanIssuerName(linesBottom[i] || '');
    if (name) return name;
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
