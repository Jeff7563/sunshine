// RegionAPI: Type definitions
// File: wbst\web_setting\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface WebSettingRecord {
  id: number;
  company_os_id?: number | null;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_hover_color?: string | null;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_created_at?: string;
  web_setting_updated_at?: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
}

export interface WebSettingListParams {
  search?: string;
}

export interface CreateWebSettingRequest {
  company_os_id: number;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_hover_color?: string | null;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
}

export interface UpdateWebSettingRequest {
  company_os_id?: number;
  web_setting_name?: string;
  web_setting_code?: string;
  web_setting_color?: string;
  web_setting_hover_color?: string | null;
  web_setting_logo?: string;
  web_setting_favicon?: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
}
