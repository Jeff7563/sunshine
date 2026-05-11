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

/** แปลง YYYY-MM-DD → DD/MM/YYYY (ค.ศ.) */
export const formatDateCE = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};
