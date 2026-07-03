/**
 * แปลง date string จาก YYYY-MM-DD → DD/MM/YYYY (พ.ศ.)
 * ถ้าต้องการ ค.ศ. ใช้ formatDateCE
 */
export const formatDate = (dateStr: any): string => {
  if (!dateStr) return '';
  
  let str = '';
  if (dateStr instanceof Date) {
    str = dateStr.toISOString().split('T')[0] || '';
  } else if (typeof dateStr === 'string') {
    str = dateStr.includes('T') ? (dateStr.split('T')[0] ?? dateStr) : dateStr;
  } else {
    str = String(dateStr);
  }

  const parts = str.split('-');
  if (parts.length !== 3) return str;
  const [year, month, day] = parts;
  const buddhistYear = Number(year) + 543;
  return `${day}/${month}/${buddhistYear}`;
};

/** แปลง YYYY-MM-DD → DD/MM/YYYY (ค.ศ.) */
export const formatDateCE = (dateStr: string): string => {
  if (!dateStr) return '';
  const normalized = dateStr.includes('T') ? (dateStr.split('T')[0] ?? dateStr) : dateStr;
  const parts = normalized.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};

/** แปลง ISO / Date → DD/MM/YYYY (ค.ศ.) HH:mm:ss */
export const formatDateTimeCE = (value?: string | Date | null): string => {
  if (!value) return '-';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};
