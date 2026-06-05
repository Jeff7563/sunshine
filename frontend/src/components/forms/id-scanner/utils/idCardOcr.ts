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
  const lines = text.split('\n');
  for (const line of lines) {
    // 1. Normalize common digit typos on this line
    const normalized = line
      .replace(/[oDU]/gi, '0')
      .replace(/[iIl|tT]/g, '1')
      .replace(/[zZ]/g, '2')
      .replace(/[sS]/g, '5')
      .replace(/[gGqQ]/g, '9')
      .replace(/[bB]/g, '8');

    // 2. Search for the standard Thai ID format: X XXXX XXXXX XX X (with spaces or hyphens)
    const match = /(\d)\s*(\d{4})\s*(\d{5})\s*(\d{2})\s*(\d)/.exec(normalized);
    if (match && match[1] && match[2] && match[3] && match[4] && match[5]) {
      const digitsOnly = `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}`;
      return `${digitsOnly[0]}-${digitsOnly.slice(1, 5)}-${digitsOnly.slice(5, 10)}-${digitsOnly.slice(10, 12)}-${digitsOnly[12]}`;
    }
  }

  // Fallback: global cleaning and matching any 13-digit sequence
  const clean = text
    .replace(/[oO\u0E2DDU]/g, '0') // o, O, อ, D, U
    .replace(/[iIl|tT\u0E44\u0E40]/g, '1') // i, I, l, |, t, T, ไ, เ
    .replace(/[zZ]/g, '2')
    .replace(/[sS]/g, '5')
    .replace(/[gGqQ]/g, '9')
    .replace(/[bB]/g, '8')
    .replace(/[^\d]/g, ''); // strip everything except digits

  const match13 = /\d{13}/.exec(clean);
  if (match13 && match13[0]) {
    const id = match13[0];
    return `${id[0]}-${id.slice(1, 5)}-${id.slice(5, 10)}-${id.slice(10, 12)}-${id[12]}`;
  }
  return null;
}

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

function correctTitlePrefix(name: string): string {
  let res = name.trim();
  
  // Fix prefix typos
  if (/^(?:น\.?ส\.?|น[\s.]*ส[\s.]*|นยส|นส\b|นล\b|นล\.)/i.test(res)) {
    res = res.replace(/^(?:น\.?ส\.?|น[\s.]*ส[\s.]*|นยส|นส\b|นล\b|นล\.)\s*/i, 'นางสาว ');
  } else if (/^(?:นย|นยา|น้าย|นาบ|wาย)\b/i.test(res)) {
    res = res.replace(/^(?:นย|นยา|น้าย|นาบ|wาย)\s*/i, 'นาย ');
  } else if (/^(?:นง|นา่ง|น้า่ง|นางง)\b/i.test(res)) {
    res = res.replace(/^(?:นง|นา่ง|น้า่ง|นางง)\s*/i, 'นาง ');
  }
  
  // Normalize spacing for standard titles
  res = res.replace(/^(นาย|นาง|นางสาว)\s*/, '$1 ');
  
  // Fix redundant or squished 'สาว'
  res = res.replace(/^นางสาว\s*สาว\s*/, 'นางสาว ');
  res = res.replace(/^นางสาวสาว\s*/, 'นางสาว ');

  // Filter watermark noise if there are > 2 parts (excluding title)
  let nameParts = res.split(/\s+/).map(p => p.trim()).filter(p => p.length > 0);
  let title = '';
  if (nameParts[0] && /^(นาย|นาง|นางสาว)$/.test(nameParts[0])) {
    title = nameParts[0];
    nameParts = nameParts.slice(1);
  }

  if (nameParts.length > 2) {
    const longerParts = nameParts.filter(p => p.length > 2);
    if (longerParts.length >= 2) {
      nameParts = longerParts;
    }
  }

  res = title ? title + ' ' + nameParts.join(' ') : nameParts.join(' ');
  return res;
}

/**
 * Step 2: ชื่อตัวและชื่อสกุล (ภาษาไทย)
 * ต้องมีคำนำหน้า (นาย/นาง/นางสาว) + ตัวอักษรไทย + สระห้ามขาด
 */
function parseThaiName(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length === 0) return null;

  // Rank lines to find the best candidate for Thai name
  let bestLine = '';
  let highestScore = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (!line) continue;
    let score = 0;

    // Check if the line has a title prefix (including common typos)
    const hasPrefix = /(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง[\u0E30-\u0E4C]*ส[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ว|น\s*\.?\s*ส\s*\.?|น\.ส\.|พล\s*\.\s*ต|พ\.ต|ร\s*\.\s*ต|ด\.ต|นย|นง|นงสาว|wาย)/i.test(line);
    if (hasPrefix) score += 60;

    // Check if the line has name labels
    const hasLabels = /ชื่อตัว|ชื่อสกุล|ชื่อตัวและชื่อสกุล|ข้อตัว|ข็อตัว|ชือตัว/i.test(line);
    if (hasLabels) score += 30;

    // If it's directly above the English name line
    const nextLine = lines[idx + 1];
    if (nextLine && /Name|Last|First/i.test(nextLine)) {
      score += 40;
    }

    // Penalize lines that are mostly English or have lots of numbers
    const engCount = (line.match(/[A-Za-z]/g) || []).length;
    const digitCount = (line.match(/\d/g) || []).length;
    const totalLen = line.length;

    if (totalLen > 0) {
      if (engCount / totalLen > 0.4) score -= 30;
      if (digitCount / totalLen > 0.3) score -= 20;
    }

    // Penalize very long or very short lines
    if (totalLen < 5 || totalLen > 80) score -= 20;

    if (score > highestScore) {
      highestScore = score;
      bestLine = line;
    }
  }

  let potentialLine = bestLine;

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
      return correctTitlePrefix(cleaned);
    }
  }

  // Fallback to title-based regex search
  const fallbackRegex = /(?:^|[^A-Za-z\u0E00-\u0E7F])(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|นย|นง|นงสาว|น\.ส\.|น\b|น\.)\s*([\u0E00-\u0E7F][\u0E00-\u0E7F\s]*)/g;
  const allMatches = [...text.matchAll(fallbackRegex)];
  const matches = allMatches.filter(m => m.index !== undefined && m.index < text.length * 0.7);
  if (matches.length > 0 && matches[0]) {
    let fullName = cleanThaiString(`${matches[0][1]} ${matches[0][2]}`);
    if (fullName.length > 3) return correctTitlePrefix(fullName);
  }

  return null;
}

function parseEngName(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const nameLine = lines.find(l => /Name\s+/i.test(l));
  if (nameLine) {
    const match = /(?:Name\s+)?(Mr\.?|Mrs\.?|Miss|Ms\.?)\s+([a-z]+)/i.exec(nameLine);
    if (match && match[1] && match[2]) {
      const title = match[1].toLowerCase().startsWith('mr') ? 'Mr.' : 
                    match[1].toLowerCase().startsWith('mrs') ? 'Mrs.' : 
                    match[1].toLowerCase().startsWith('miss') ? 'Miss' : 'Ms.';
      return `${title} ${match[2].trim()}`;
    }
  }
  // Fallback global search
  const match = /\b(Mr\.?|Mrs\.?|Miss|Ms\.?)\s+([a-z]+)/i.exec(text);
  if (match && match[1] && match[2]) {
    const title = match[1].toLowerCase().startsWith('mr') ? 'Mr.' : 
                  match[1].toLowerCase().startsWith('mrs') ? 'Mrs.' : 
                  match[1].toLowerCase().startsWith('miss') ? 'Miss' : 'Ms.';
    return `${title} ${match[2].trim()}`;
  }
  return null;
}

function parseEngLastName(text: string): string | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const lastNameLine = lines.find(l => /(Last|Lest)\s*(name|nane)?/i.test(l));
  if (lastNameLine) {
    const match = /(?:Last|Lest)\s*(?:name|nane)?\s*[:\-=]?\s*([a-z]+)/i.exec(lastNameLine);
    if (match && match[1]) return match[1].trim();
  }
  
  // Fallback: the line directly below the English Name line
  const nameLineIdx = lines.findIndex(l => /Name\s+/i.test(l));
  if (nameLineIdx >= 0 && nameLineIdx < lines.length - 1) {
    const nextLine = lines[nameLineIdx + 1];
    if (nextLine) {
      const match = /([a-z]+)$/i.exec(nextLine);
      if (match && match[1] && !/Date|Birth|Issue|Expiry/i.test(nextLine)) {
        return match[1].trim();
      }
    }
  }

  // Global fallback for Last name anywhere in the text
  const globalMatch = /(?:Last|Lest)\s*(?:name|nane)?\s*[:\-=]?\s*([a-z]+)/i.exec(text);
  if (globalMatch && globalMatch[1]) return globalMatch[1].trim();

  return null;
}

function extractDateFromLabel(text: string, labelRegex: RegExp, searchWindow = [-1, 0, 1]): { day: string, month: string, year: number } | null {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const labelIdx = lines.findIndex(l => labelRegex.test(l));
  if (labelIdx === -1) return null;

  for (const offset of searchWindow) {
    const idx = labelIdx + offset;
    if (idx >= 0 && idx < lines.length) {
      const lineRaw = lines[idx];
      if (!lineRaw) continue;
      // Normalize common OCR digit typos in this line before processing
      const lineText = lineRaw
        .replace(/(\d)[oO]/g, '$10')
        .replace(/[oO](\d)/g, '0$1')
        .replace(/(\d)[il|]/g, '$11')
        .replace(/[il|](\d)/g, '1$1')
        .replace(/(\d)[sS]/g, '$15')
        .replace(/[sS](\d)/g, '5$1');
      
      // 1. Try English date format first: D Mon. YYYY
      const engMatch = new RegExp(String.raw`(\d{1,2})\s+(${ENG_MONTH})\.?\s*(\d{4})`, 'i').exec(lineText);
      if (engMatch && engMatch[1] && engMatch[2] && engMatch[3]) {
        const enMonth = engMatch[2];
        const thMonth = EN_MONTHS[enMonth.substring(0, 3)] || EN_MONTHS[enMonth] || enMonth;
        const thYear = Number.parseInt(engMatch[3]) + 543;
        return {
          day: engMatch[1],
          month: thMonth,
          year: thYear,
        };
      }

      // 2. Try Thai date format: D (month) YYYY
      const thaiMatch = new RegExp(String.raw`(\d{1,2})\s*(${THAI_MONTH})\s*(\d{4})`, 'i').exec(lineText);
      if (thaiMatch && thaiMatch[1] && thaiMatch[2] && thaiMatch[3] && !/[a-zA-Z]/.test(thaiMatch[2])) {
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
  if (dates.length > 0 && dates[0]) {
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
  if (dates.length > 0 && dates[0]) {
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
  
  if (match && match[1]) {
    const candidate = match[1];
    // Loose matching for religion words (since watermarks/seals block them)
    if (/^[พทธุ]/i.test(candidate) || /[ทธด]$/.test(candidate) || /พ/.test(candidate)) return 'พุทธ';
    if (/^[ออิ]/i.test(candidate) || /ลาม/i.test(candidate)) return 'อิสลาม';
    if (/^[คร]/i.test(candidate) || /ริส/i.test(candidate)) return 'คริสต์';
  }

  // Fallback global search for standard words & common typos
  const norm = normalizeForMatching(cleanText);
  if (/พุทธ|พุธ|พทธ|พธ|พท|พุท|พุฒ|พุต|พุน|พธุ|พุทร/.test(cleanText) || /พท|พธ|พทธ|พด|พต|พน/.test(norm)) return 'พุทธ';
  if (/อิสลาม|อิส|อสลม|อสล|อิสล|อิลลาม/.test(cleanText) || /อสลม|อสล/.test(norm)) return 'อิสลาม';
  if (/คริสต์|คริส|ครสต|ครส|คริต|คริสติ|คริด/.test(cleanText) || /ครสต|ครส/.test(norm)) return 'คริสต์';
  if (/พราหมณ์|พราหม|พรหม/.test(cleanText) || /พรหม/.test(norm)) return 'พราหมณ์';
  if (/ซิกข์|ซิก/.test(cleanText) || /ซก/.test(norm)) return 'ซิกข์';
  if (/ฮินดู|ฮนด/.test(cleanText) || /ฮนด/.test(norm)) return 'ฮินดู';
  if (/ไม่มี|ไมม/.test(cleanText) || /ไมม/.test(norm)) return 'ไม่มี';

  return null;
}

/**
 * Step 8: ที่อยู่ (เลขที่ หมู่ ตำบล อำเภอ จังหวัด ถนน)
 */
const THAI_PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา', 
  'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก', 
  'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน', 
  'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 
  'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต', 
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี', 
  'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ', 
  'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี', 
  'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อุดรธานี', 'อุทัยธานี', 
  'อุตรดิตถ์', 'อุบลราชธานี', 'อำนาจเจริญ'
];

function healAddressProvince(address: string): string {
  let cleaned = address;
  const stripVowels = (str: string) => str.replace(/[\u0E30-\u0E3A\u0E40-\u0E4E]/g, '');

  for (const province of THAI_PROVINCES) {
    const strippedProv = stripVowels(province);
    if (strippedProv.length >= 4) {
      const prefix = strippedProv.substring(0, strippedProv.length - 1);
      const pattern = prefix.split('').map(c => c + '[\u0E30-\u0E3A\u0E40-\u0E4E]*').join('');
      // Match the pattern of the province (optionally with prefix)
      // Allow prefix like จ. or ร. or ว. to be replaced
      const regex = new RegExp('(?:จ\\.?\\s*|จังหวัด\\s*|[รว]\\.?\\s*)?' + pattern + '[ก-ฮ]*', 'gi');
      
      const matches = [...cleaned.matchAll(regex)];
      if (matches.length > 0) {
        const lastMatch = matches[matches.length - 1];
        if (lastMatch && lastMatch.index !== undefined) {
          const matchStr = lastMatch[0];
          const matchIndex = lastMatch.index;
          
          const contextBefore = cleaned.substring(Math.max(0, matchIndex - 10), matchIndex);
          const isDistrictContext = /(?:อ\.|อำเภอ|เมือง)\s*$/.test(contextBefore);
          
          if (!isDistrictContext) {
            cleaned = 
              cleaned.substring(0, matchIndex) + 
              'จ.' + province + 
              cleaned.substring(matchIndex + matchStr.length);
            break;
          } else if (matches.length > 1) {
            const prevMatch = matches[matches.length - 2];
            if (prevMatch && prevMatch.index !== undefined) {
              const prevMatchStr = prevMatch[0];
              const prevMatchIndex = prevMatch.index;
              const prevContextBefore = cleaned.substring(Math.max(0, prevMatchIndex - 10), prevMatchIndex);
              const prevIsDistrict = /(?:อ\.|อำเภอ|เมือง)\s*$/.test(prevContextBefore);
              if (!prevIsDistrict) {
                cleaned = 
                  cleaned.substring(0, prevMatchIndex) + 
                  'จ.' + province + 
                  cleaned.substring(prevMatchIndex + prevMatchStr.length);
                break;
              }
            }
          }
        }
      }
    }
  }
  return cleaned;
}

function cleanAndFormatAddress(addr: string): string {
  let cleaned = addr;
  cleaned = cleaned.replace(/[^\u0E01-\u0E4C0-9\s/.-]/g, ' ');
  cleaned = cleaned.replace(/\s\.\s/g, ' ');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  cleaned = cleaned.replace(/\bหมู\s+(\d+)/g, 'หมู่ $1')
                   .replace(/\bหมูที\s+(\d+)/g, 'หมู่ที่ $1')
                   .replace(/\bหมูที่\s+(\d+)/g, 'หมู่ที่ $1');

  cleaned = cleaned.replace(/(?:^|\s)[5อ](?:\.|\s)?([ก-ฮ]{2,})/g, ' อ.$1')
                   .replace(/(?:^|\s)[ดต](?:\.|\s)?([ก-ฮ]{2,})/g, ' ต.$1');

  // Ensure it starts with ที่อยู่ and strip broken variants
  cleaned = cleaned.replace(/^(?:.*?)(ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว|ทียู|ที่ยู่|ทีอยู|ทีอยู่|ทอย)\s*/, '');
  if (!cleaned.startsWith('ที่อยู่')) {
    cleaned = 'ที่อยู่ ' + cleaned.trim();
  }

  cleaned = healAddressProvince(cleaned);

  // Remove any words or numbers between ต. และ อ.
  cleaned = cleaned.replace(/(ต\.\s*[\u0E01-\u0E4C]+)\s+[^อต\s]+(?:\s+[^อต\s]+)*\s+(อ\.)/g, '$1 $2');

  // Remove any words or numbers between อ. และ จ.
  cleaned = cleaned.replace(/(อ\.\s*[\u0E01-\u0E4C]+)\s+[^อจ\s]+(?:\s+[^อจ\s]+)*\s+(จ\.)/g, '$1 $2');

  // Truncate address right after the province name to clean up any trailing OCR noise
  for (const province of THAI_PROVINCES) {
    const provIndex = cleaned.lastIndexOf(province);
    if (provIndex !== -1) {
      cleaned = cleaned.substring(0, provIndex + province.length);
      break;
    }
  }

  return cleaned.replace(/\s+/g, ' ').trim();
}

function parseAddress(text: string): string | null {
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    const normalizedLine = line
      .replace(/(\d)[oO]/g, '$10')
      .replace(/[oO](\d)/g, '0$1')
      .replace(/(\d)[il|I]/g, '$11')
      .replace(/[il|I](\d)/g, '1$1')
      .replace(/(\d)[sS]/g, '$15')
      .replace(/[sS](\d)/g, '5$1')
      .replace(/(\d)[bB]/g, '$18')
      .replace(/[bB](\d)/g, '8$1');

    const hasAddressKeywords = 
      /(ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ทียู|ที่ยู่|ทีอยู|ทีอยู่)/.test(normalizedLine) || 
      /หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ/.test(normalizedLine) ||
      (/^\d+/.test(normalizedLine.trim()) && /หมู่|หมู|ต\.|ตำบล|อ\.|อำเภอ|จ\.|จังหวัด/.test(normalizedLine));

    if (hasAddressKeywords) {
      let addr = normalizedLine.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว|ทียู|ที่ยู่|ทีอยู|ทีอยู่)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      
      for (let j = 1; j <= 2; j++) {
        const nextLine = lines[i + j];
        if (nextLine && nextLine.trim().length > 3) {
          const isDateLine = /(?:25\d{2}|20\d{2})/.test(nextLine) || /ออกบัตร|หมดอายุ|ศาสนา|พุทธ|คริสต์|อิสลาม|Issue|Expiry|Birth|Date/i.test(nextLine);
          if (isDateLine) {
            break;
          }
          const normalizedNextLine = nextLine.trim()
            .replace(/(\d)[oO]/g, '$10')
            .replace(/[oO](\d)/g, '0$1')
            .replace(/(\d)[il|I]/g, '$11')
            .replace(/[il|I](\d)/g, '1$1')
            .replace(/(\d)[sS]/g, '$15')
            .replace(/[sS](\d)/g, '5$1')
            .replace(/(\d)[bB]/g, '$18')
            .replace(/[bB](\d)/g, '8$1');
          addr += ' ' + normalizedNextLine;
        } else {
          break;
        }
      }
      
      const cleaned = cleanAndFormatAddress(addr);
      if (cleaned.length > 10) return cleaned;
    }
  }

  const cleanLines = lines.map(l => l.trim()).filter(l => l.length > 0);
  const issueIdx = cleanLines.findIndex(l => /ออกบัตร|Issue/i.test(l));
  if (issueIdx !== -1) {
    const addressCandidateLines: string[] = [];
    for (let idx = issueIdx - 1; idx >= 0; idx--) {
      const line = cleanLines[idx];
      if (line) {
        const isDateLine = /(?:25\d{2}|20\d{2})/.test(line) || /เกิดวันที่|Birth|วันเกิด|หมดอายุ|Expiry|ออกบัตร|Issue/i.test(line);
        if (!isDateLine && line.length > 2) {
          addressCandidateLines.unshift(line);
          if (addressCandidateLines.length >= 2) {
            break;
          }
        }
      }
    }
    if (addressCandidateLines.length > 0) {
      let addr = addressCandidateLines.join(' ');
      addr = addr.replace(/^(?:ที่อยู่|ทอยู|ทอยู่|ที่อยู|ท่อยู่|ทือยู่|ที่ออยู่|ทียว|ทียู|ที่ยู่|ทีอยู|ทีอยู่)\s*/, '').replace(/^[=:\-\s]+/, '').trim();
      const cleaned = cleanAndFormatAddress(addr);
      if (cleaned.length > 10) return cleaned;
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
  // Merge spaces inside 4-digit years (e.g., "25 64" -> "2564", "20 21" -> "2021")
  let preCleaned = text
    .replace(/(25|20)\s+(\d{2})\b/g, '$1$2')
    .replace(/(\d)[oO]/g, '$10')
    .replace(/[oO](\d)/g, '0$1')
    .replace(/(\d)[il|]/g, '$11')
    .replace(/[il|](\d)/g, '1$1')
    .replace(/(\d)[sS]/g, '$15')
    .replace(/[sS](\d)/g, '5$1');

  if (lastText === preCleaned) return cachedDates;
  lastText = preCleaned;
  
  interface ExtendedDate {
    day: string;
    month: string;
    year: number;
    isEnglish?: boolean;
  }

  const dates: ExtendedDate[] = [];

  // Match any Day (1-2 digits) + Month (Thai/English chars, dots, digits like 3.8. or 3.9.) + Year (4 digits)
  // Example matches: "14 3.8. 2564", "23 3.9. 2573", "24 ม.ค. 2549", "24 Jan. 2006"
  const dateRegex = /(\d{1,2})\s*([\u0E00-\u0E7F[a-zA-Z\d.,\-\/]+)\s*(\d{4})/g;
  const matches = [...preCleaned.matchAll(dateRegex)];

  for (const m of matches) {
    if (m && m[1] && m[2] && m[3]) {
      const day = m[1];
      const rawMonth = m[2].trim().toLowerCase();
      const yearVal = Number.parseInt(m[3]);

      let month = 'ม.ค.'; // Default fallback
      let matched = false;
      let isEnglish = false;

      // 1. Check for common Thai month spelling & OCR typos (e.g. 3.8. -> มิ.ย., 3.9. -> ม.ค.)
      if (/3\.?8|มิ|ม\.?ย/.test(rawMonth)) {
        month = 'มิ.ย.';
        matched = true;
      } else if (/3\.?9|ม\.?ค/.test(rawMonth)) {
        month = 'ม.ค.';
        matched = true;
      } else if (/ก\.?พ/.test(rawMonth)) {
        month = 'ก.พ.';
        matched = true;
      } else if (/มี/.test(rawMonth)) {
        month = 'มี.ค.';
        matched = true;
      } else if (/เม/.test(rawMonth)) {
        month = 'เม.ย.';
        matched = true;
      } else if (/พ\.?ค/.test(rawMonth)) {
        month = 'พ.ค.';
        matched = true;
      } else if (/ก\.?ค/.test(rawMonth)) {
        month = 'ก.ค.';
        matched = true;
      } else if (/ส\.?ค/.test(rawMonth)) {
        month = 'ส.ค.';
        matched = true;
      } else if (/ก\.?ย/.test(rawMonth)) {
        month = 'ก.ย.';
        matched = true;
      } else if (/ต\.?ค/.test(rawMonth)) {
        month = 'ต.ค.';
        matched = true;
      } else if (/พ\.?ย/.test(rawMonth)) {
        month = 'พ.ย.';
        matched = true;
      } else if (/ธ\.?ค/.test(rawMonth)) {
        month = 'ธ.ค.';
        matched = true;
      }

      // 2. Check English month
      if (!matched) {
        const enMonthPrefix = rawMonth.substring(0, 3);
        for (const [key, val] of Object.entries(EN_MONTHS)) {
          if (key.toLowerCase().startsWith(enMonthPrefix)) {
            month = val;
            matched = true;
            isEnglish = true;
            break;
          }
        }
      }

      if (yearVal >= 2400 && yearVal <= 2650) {
        dates.push({ day, month, year: yearVal, isEnglish });
      } else if (yearVal >= 1900 && yearVal <= 2100) {
        dates.push({ day, month, year: yearVal + 543, isEnglish });
      }
    }
  }

  // Deduplicate by year, prioritizing English-parsed months
  const unique: ExtendedDate[] = [];
  for (const d of dates) {
    const existingIdx = unique.findIndex(u => u.year === d.year);
    if (existingIdx === -1) {
      unique.push(d);
    } else {
      const existing = unique[existingIdx];
      if (existing) {
        // Favor the English-parsed date because English OCR for months is much more reliable
        if (!existing.isEnglish && d.isEnglish) {
          unique[existingIdx] = d;
        } else if (existing.month === 'ม.ค.' && d.month !== 'ม.ค.') {
          // Fallback: if existing is fallback 'ม.ค.' and new one is more specific
          unique[existingIdx] = d;
        }
      }
    }
  }

  cachedDates = unique.map(({ day, month, year }) => ({ day, month, year })).sort((a, b) => a.year - b.year);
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
    // If the line contains a 4-digit number or date keywords, it is likely a date line, not an issuer name
    if (/\d{4}/.test(line) || /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)/i.test(line) || /(?:วัน|อายุ|date|expire|หมด)/i.test(line)) {
      return null;
    }

    const parenMatch = /\(([^)]+)\)/.exec(line);
    let namePart = (parenMatch && parenMatch[1]) ? parenMatch[1] : line;

    namePart = namePart
      .replace(/เจ้าพนักงานออกบัตร|เจ้าพนักงาน|ออกบัตร|ท้องถิ่น|กรุงเทพมหานคร/g, '')
      .replace(/[()[\]{}1lI|:-]/g, '')
      .trim();

    const titleMatch = /(นาย|นาง|นางสาว|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ย|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง|น[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ง[\u0E30-\u0E4C]*ส[\u0E30-\u0E4C]*า[\u0E30-\u0E4C]*ว|พล\s*\.\s*ต|พ\.ต|ร\s*\.\s*ต|ด\.ต|น\s*\.?\s*ส\s*\.?|ร้อยตำรวจ|ร\.ต\.|พันตำรวจ|พ\.ต\.|นายอำเภอ|ปลัด|ผู้ว่า|นายก|นย|นง|นาบ|นาต|นาv)/i.exec(namePart);
    if (titleMatch) {
      namePart = namePart.substring(titleMatch.index);
    }

    const cleaned = cleanThaiString(namePart);
    if (cleaned.length > 3 && cleaned.length < 35) {
      return cleaned;
    }
    return null;
  };

  // Find the line index of "เจ้าพนักงานออกบัตร" (handle common OCR typos, ensuring we do not match "วันออกบัตร")
  const labelIdx = lines.findIndex(l => 
    /พ(นั|นิ|น)กงาน/i.test(l) || 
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



function crossCorrectFields(results: ScanResult[]): ScanResult[] {
  const getVal = (id: string) => results.find(r => r.step.id === id)?.value || null;
  const setVal = (id: string, val: string | null) => {
    const res = results.find(r => r.step.id === id);
    if (res) {
      res.value = val;
      res.isFound = val !== null && val.trim().length > 0;
    }
  };

  let thaiName = getVal('thaiName');
  const engName = getVal('engName');
  const engLastName = getVal('engLastName');
  let thaiDob = getVal('thaiDob');
  let engDob = getVal('engDob');



  // 1. Correct Thai Name Prefix based on English Name title
  if (engName && thaiName) {
    const isMale = /^(mr|mister)\.?\b/i.test(engName);
    const isFemaleMiss = /^(miss|ms)\.?\b/i.test(engName);
    const isFemaleMrs = /^mrs\.?\b/i.test(engName);

    if (isMale) {
      // Force "นาย"
      if (/^(นาง\s*สาว|นางสาว|นาง)\s*/.test(thaiName)) {
        thaiName = thaiName.replace(/^(นาง\s*สาว|นางสาว|นาง)\s*/, 'นาย ');
      } else if (!thaiName.startsWith('นาย ')) {
        thaiName = 'นาย ' + thaiName;
      }
      setVal('thaiName', thaiName);
    } else if (isFemaleMiss) {
      // Force "นางสาว"
      if (/^(นาย|นาง)\s*/.test(thaiName)) {
        thaiName = thaiName.replace(/^(นาย|นาง)\s*/, 'นางสาว ');
      } else if (!thaiName.startsWith('นางสาว ')) {
        thaiName = 'นางสาว ' + thaiName;
      }
      setVal('thaiName', thaiName);
    } else if (isFemaleMrs) {
      // Force "นาง"
      if (/^(นาย|นาง\s*สาว|นางสาว)\s*/.test(thaiName)) {
        thaiName = thaiName.replace(/^(นาย|นาง\s*สาว|นางสาว)\s*/, 'นาง ');
      } else if (!thaiName.startsWith('นาง ')) {
        thaiName = 'นาง ' + thaiName;
      }
      setVal('thaiName', thaiName);
    }
  }

  // 2. Synchronize Born Date / Date of Birth (thaiDob <-> engDob)
  if (engDob && !thaiDob) {
    const match = /(\d{1,2})\s*([A-Za-z]+)\.?\s*(\d{4})/.exec(engDob);
    if (match && match[1] && match[2] && match[3]) {
      const day = match[1];
      const enMon = match[2].substring(0, 3);
      const thMon = EN_MONTHS[enMon] || EN_MONTHS[match[2]] || 'ม.ค.';
      const enYear = Number.parseInt(match[3]);
      const thYear = enYear < 2400 ? enYear + 543 : enYear;
      thaiDob = `${day} ${thMon} ${thYear}`;
      setVal('thaiDob', thaiDob);
    }
  } else if (thaiDob && !engDob) {
    const match = /(\d{1,2})\s*([^\s\d]+)\s*(\d{4})/.exec(thaiDob);
    if (match && match[1] && match[2] && match[3]) {
      const day = match[1];
      const thMon = match[2].replace(/[.\s]/g, '');
      const enMon = TH_TO_EN_MONTHS[thMon] || TH_TO_EN_MONTHS[match[2]] || 'Jan.';
      const thYear = Number.parseInt(match[3]);
      const enYear = thYear > 2400 ? thYear - 543 : thYear;
      engDob = `${day} ${enMon} ${enYear}`;
      setVal('engDob', engDob);
    }
  } else if (thaiDob && engDob) {
    const engMatch = /(\d{1,2})\s*([A-Za-z]+)\.?\s*(\d{4})/.exec(engDob);
    const thaiMatch = /(\d{1,2})\s*([^\s\d]+)\s*(\d{4})/.exec(thaiDob);
    if (engMatch && engMatch[1] && engMatch[2] && engMatch[3] && thaiMatch && thaiMatch[1] && thaiMatch[2] && thaiMatch[3]) {
      const day = engMatch[1];
      const enMon = engMatch[2].substring(0, 3);
      const thMon = EN_MONTHS[enMon] || EN_MONTHS[engMatch[2]] || thaiMatch[2];
      const enYear = Number.parseInt(engMatch[3]);
      const thYear = enYear < 2400 ? enYear + 543 : enYear;
      
      setVal('thaiDob', `${day} ${thMon} ${thYear}`);
      setVal('engDob', `${day} ${TH_TO_EN_MONTHS[thMon] || enMon + '.'} ${enYear}`);
    }
  }

  return results;
}

// ============================================================
// Main function: สแกนทั้งหมดและคืนผลทุก step
// ============================================================
export function parseAllSteps(rawText: string): ScanResult[] {
  const rawResults = SCAN_STEPS.map((step) => {
    const value = step.parse(rawText);
    return {
      step,
      value,
      isFound: value !== null && value.trim().length > 0,
    };
  });
  return crossCorrectFields(rawResults);
}
