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
  { value: 'Kanit', label: 'Kanit (โค้งมน สวยงาม)' },
];

export const FONT_SIZES = [
  { value: '13px', label: 'เล็ก (13px)' },
  { value: '14px', label: 'ปกติ (14px)' },
  { value: '15px', label: 'ปานกลาง (15px)' },
  { value: '16px', label: 'ใหญ่ (16px)' },
];

export const FONT_WEIGHTS = [
  { value: 'font-light', label: 'บางเบา (Light)' },
  { value: 'font-normal', label: 'ปกติ (Normal)' },
  { value: 'font-medium', label: 'หนาปานกลาง (Medium)' },
  { value: 'font-semibold', label: 'หนา (Semibold)' },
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
  copyright_text: 'Copyright © 2026 Sunshine ERP. All rights reserved.',
  company_os_id: null,
};
