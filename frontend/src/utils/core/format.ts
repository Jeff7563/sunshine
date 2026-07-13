// Utility Functions for Data Formatting

/**
 * Format date string to dd/MM/yyyy (วัน/เดือน/ปี)
 * Accepts: yyyy-mm-dd, ISO datetime, dd-mm-yyyy, dd/MM/yyyy
 */
export const formatDateDMY = (value?: string | null): string => {
  if (!value) return '-';
  const trimmed = value.trim();
  if (!trimmed) return '-';
  const isoDate = trimmed.includes('T') ? trimmed.slice(0, 10) : trimmed;
  const isoMatch = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}/${month}/${year}`;
  }
  const dmyDashMatch = isoDate.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmyDashMatch) {
    const [, day, month, year] = dmyDashMatch;
    return `${day}/${month}/${year}`;
  }
  const dmySlashMatch = isoDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmySlashMatch) return isoDate;
  return trimmed;
};

/**
 * Format date to Thai locale
 */
export const formatDate = (date: Date | string | null | undefined, format: 'short' | 'long' | 'full' = 'short'): string => {
  if (!date) return '-';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(dateObj.getTime())) return '-';

  const options: Record<'short' | 'long' | 'full', Intl.DateTimeFormatOptions> = {
    short: { year: 'numeric', month: '2-digit', day: '2-digit' },
    long: { year: 'numeric', month: 'long', day: 'numeric' },
    full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  };

  return dateObj.toLocaleDateString('th-TH', options[format]);
};

/**
 * Format number to currency
 */
export const formatCurrency = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '-';

  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format number with thousands separator
 */
export const formatNumber = (num: number | null | undefined): string => {
  if (num === null || num === undefined) return '-';

  return new Intl.NumberFormat('th-TH').format(num);
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone: string | null | undefined): string => {
  if (!phone) return '-';

  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  return phone;
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string | null | undefined): string => {
  if (!str) return '';

  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Truncate text
 */
export const truncate = (text: string | null | undefined, length: number = 50): string => {
  if (!text) return '';

  if (text.length <= length) return text;

  return text.slice(0, length) + '...';
};

/**
 * Convert string to slug
 */
export const toSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/** วันที่ปัจจุบันตาม timezone Asia/Bangkok (ปี พ.ศ.) */
export const getThaiNowParts = (): { year: number; buddhistYear: number; month: string; day: string } => {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  return {
    year: now.getFullYear(),          // ค.ศ.
    buddhistYear: now.getFullYear() + 543, // พ.ศ. (คงไว้เผื่อที่อื่นใช้)
    month: String(now.getMonth() + 1).padStart(2, '0'),
    day: String(now.getDate()).padStart(2, '0'),
  };
};

/**
 * แปลง date string จาก YYYY-MM-DD → DD/MM/YYYY (พ.ศ.)
 */
export const formatDateBuddhist = (dateStr: unknown): string => {
  if (!dateStr) return '';

  let str = '';
  if (dateStr instanceof Date) {
    str = dateStr.toISOString().split('T')[0] || '';
  } else if (typeof dateStr === 'string') {
    str = dateStr;
  } else {
    str = String(dateStr);
  }

  const parts = str.split('-');
  if (parts.length !== 3) return str;
  const [year, month, day] = parts;
  const buddhistYear = Number(year) + 543;
  return `${day}/${month}/${buddhistYear}`;
};

/** แปลงวันที่+เวลาเป็นข้อความไทยแบบย่อ เช่น "9 ก.ค. 2569 14:30" ใช้แสดง metadata (สร้าง/แก้ไขล่าสุด) */
export const formatDateTimeThai = (dateStr?: string): string => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

/** แปลง YYYY-MM-DD → DD/MM/YYYY (ค.ศ.) */
export const formatDateISOToCE = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};

/** วันที่ + เวลา แบบไทย แต่ปีเป็น ค.ศ. (gregory) เช่น 10 ก.ค. 2026 14:30 */
export const formatDateTimeCE = (dateStr?: string | Date | null): string => {
  if (!dateStr) return '-';
  const date = dateStr instanceof Date ? dateStr : new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleString('th-TH-u-ca-gregory', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
