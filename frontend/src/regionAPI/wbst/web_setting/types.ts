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
