import type { ThTambon } from '@/regionAPI/th/types';
import type { CustomerAddress, ThaiTambon } from '../uiTypes';

export const createEmptyAddress = (): CustomerAddress => ({
  id: Date.now(),
  houseNo: '', soi: '', road: '', village: '',
  tambonCode: '', tambonName: '',
  amphurCode: '', amphurName: '',
  provinceCode: '', provinceName: '',
  zipCode: '', phone: '', phone2: '', email: '', remarks: '',
  lat: null, lng: null,
});

const normalizeZipCode = (value: unknown): string => {
  const text = String(value ?? '').trim();
  return /^\d{5}$/.test(text) ? text : '';
};

const pickString = (value: unknown): string => String(value ?? '').trim();

export const normalizeAreaName = (value: unknown): string =>
  String(value ?? '').trim().toLowerCase().replace(/\s+/g, '')
    .replace(/^(จังหวัด|จ\.|อำเภอ|อ\.|ตำบล|ต\.|เขต|แขวง)/, '');

export const toInternalTambon = (row: ThTambon | Record<string, unknown>): ThaiTambon => {
  const r = row as Record<string, unknown>;
  return {
    tambonCode: pickString(r.tambon_code ?? r.tambonCode),
    tambonName: pickString(r.tambon_name ?? r.tambonName),
    amphurCode: pickString(r.amphur_code ?? r.amphurCode),
    amphurName: pickString(r.amphur_name ?? r.amphurName),
    provinceCode: pickString(r.province_code ?? r.provinceCode),
    provinceName: pickString(r.province_name ?? r.provinceName),
    zipCode: normalizeZipCode(r.zip_code ?? r.zipCode),
  };
};

const findLongestMatch = (text: string, values: string[]): string =>
  values.filter((v) => v && text.includes(v)).sort((a, b) => b.length - a.length)[0] ?? '';

export const parseThaiIdCardAddress = (rawAddress: string, dataset: ThaiTambon[]) => {
  const text = rawAddress.replace(/\s+/g, ' ').trim();
  if (!text) {
    return {
      houseNo: '', village: '', soi: '', road: '', zipCode: '',
      tambonName: '', amphurName: '', provinceName: '',
    };
  }

  const zipCode = text.match(/(\d{5})(?!.*\d)/)?.[1] ?? '';
  const provinceName = findLongestMatch(text, [...new Set(dataset.map((i) => i.provinceName))]);
  const provinceRows = provinceName ? dataset.filter((i) => i.provinceName === provinceName) : dataset;
  const amphurName = findLongestMatch(text, [...new Set(provinceRows.map((i) => i.amphurName))]);
  const amphurRows = amphurName ? provinceRows.filter((i) => i.amphurName === amphurName) : provinceRows;
  const tambonName = findLongestMatch(text, [...new Set(amphurRows.map((i) => i.tambonName))]);
  const houseNo = text.match(/(?:เลขที่|บ้านเลขที่)?\s*(\d+[\/\-]?\d*)/)?.[1] ?? '';
  const villageNo = text.match(/หมู่(?:ที่)?\s*(\d+)/)?.[1] ?? '';
  const area = '(?:ตำบล|ต\\.|อำเภอ|อ\\.|จังหวัด|จ\\.|หมู่(?:ที่)?|รหัสไปรษณีย์|\\d{5}|$)';
  const soi = text.match(new RegExp(`(?:ซอย|ซ\\.)\\s*(.+?)(?=\\s*${area})`))?.[1]?.trim() ?? '';
  const road = text.match(new RegExp(`(?:ถนน|ถ\\.)\\s*(.+?)(?=\\s*${area})`))?.[1]?.trim() ?? '';
  return { houseNo, village: villageNo, soi, road, zipCode, tambonName, amphurName, provinceName };
};

export const pickZipCode = (rows: ThaiTambon[]): string => {
  const zips = [...new Set(rows.map((i) => normalizeZipCode(i.zipCode)).filter(Boolean))];
  return zips.length === 1 ? (zips[0] ?? '') : '';
};

export const resolveTambonRecord = (dataset: ThaiTambon[], item: Record<string, unknown>): ThaiTambon | null => {
  const tambonCode = String(item.tambonCode ?? '').trim();
  const tambonName = String(item.tambonName ?? '').trim();
  const amphurCode = String(item.amphurCode ?? '').trim();
  const provinceCode = String(item.provinceCode ?? '').trim();
  if (tambonCode) {
    const byCode = dataset.find((r) => r.tambonCode === tambonCode);
    if (byCode) return byCode;
  }
  if (tambonName) {
    const byName = dataset.find((r) => {
      if (r.tambonName !== tambonName) return false;
      if (amphurCode && r.amphurCode !== amphurCode) return false;
      if (provinceCode && r.provinceCode !== provinceCode) return false;
      return true;
    });
    if (byName) return byName;
  }
  return null;
};

export { normalizeZipCode };
