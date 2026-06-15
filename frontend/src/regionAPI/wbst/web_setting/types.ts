// RegionAPI: Type definitions
// File: wbst\web_setting\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface WebSettingRecord {
  id: number;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_created_at?: string;
  web_setting_updated_at?: string;

  /*
   * =========================================================================
   * NOTE:
   * หลังจากทำ UI เสร็จแล้ว ให้แจ้ง Backend Developer เพิ่มคอลัมน์ต่อไปนี้ในตาราง `web_setting`:
   * 
   * 1. `web_setting_font_family` (VARCHAR / TEXT) - สำหรับเก็บชื่อฟอนต์ เช่น "Prompt", "Sarabun"
   * 2. `web_setting_font_size` (VARCHAR) - สำหรับเก็บขนาดฟอนต์ เช่น "14px", "16px"
   * 3. `web_setting_font_weight` (VARCHAR) - สำหรับเก็บความหนาฟอนต์ เช่น "font-normal", "font-medium"
   * 4. `web_setting_login_image` (TEXT / MEDIUMTEXT) - สำหรับเก็บ URL รูปภาพ Login Cover (หรือ Base64 ชั่วคราว)
   * 5. `web_setting_copyright` (VARCHAR / TEXT) - สำหรับเก็บข้อความลิขสิทธิ์ด้านล่าง Footer
   * 6. `web_setting_text_color` (VARCHAR) - สำหรับเก็บสีตัวหนังสือ (เช่น #ffffff)
   * 
   * และนำคอมเมนต์ด้านล่างนี้ออกเพื่อเปิดใช้ฟิลด์อย่างเป็นทางการ:
   * =========================================================================
   */
  // web_setting_font_family?: string;
  // web_setting_font_size?: string;
  // web_setting_font_weight?: string;
  // web_setting_login_image?: string;
  // web_setting_copyright?: string;
  // web_setting_text_color?: string;
}

export interface WebSettingListParams {
  search?: string;
}

export interface CreateWebSettingRequest {
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_logo: string;
  web_setting_favicon: string;
}

export interface UpdateWebSettingRequest {
  web_setting_name?: string;
  web_setting_code?: string;
  web_setting_color?: string;
  web_setting_logo?: string;
  web_setting_favicon?: string;
}
