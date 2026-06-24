export interface WebSetupFormData {
  company_name: string;
  browser_title: string;
  web_setting_color: string;
  web_setting_hover_color: string;
  web_setting_text_color: string;
  logo_url: string;
  favicon_url: string;
  login_image_url: string;
  font_family: string;
  font_size: string;
  font_weight: string;
  copyright_text: string;
  company_os_id: number | null;
}

export const GOOGLE_FONTS = [
  { value: 'Kanit', label: 'Kanit (เนเธเนเธเธกเธ เธชเธงเธขเธเธฒเธก)' },
];

export const FONT_SIZES = [
  { value: '13px', label: 'เน€เธฅเนเธ (13px)' },
  { value: '14px', label: 'เธเธเธ•เธด (14px)' },
  { value: '15px', label: 'เธเธฒเธเธเธฅเธฒเธ (15px)' },
  { value: '16px', label: 'เนเธซเธเน (16px)' },
];

export const FONT_WEIGHTS = [
  { value: 'font-light', label: 'เธเธฒเธเน€เธเธฒ (Light)' },
  { value: 'font-normal', label: 'เธเธเธ•เธด (Normal)' },
  { value: 'font-medium', label: 'เธซเธเธฒเธเธฒเธเธเธฅเธฒเธ (Medium)' },
  { value: 'font-semibold', label: 'เธซเธเธฒ (Semibold)' },
];

export const DEFAULT_SETTINGS: WebSetupFormData = {
  company_name: '',
  browser_title: 'Sunshine ERP',
  web_setting_color: '#f97316',
  web_setting_hover_color: '', // empty = auto-generate from primary
  web_setting_text_color: '#ffffff',
  logo_url: '',
  favicon_url: '',
  login_image_url: '',
  font_family: 'Kanit',
  font_size: '14px',
  font_weight: 'font-normal',
  copyright_text: 'Copyright ยฉ 2026 Sunshine ERP. All rights reserved.',
  company_os_id: null,
};
