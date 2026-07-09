export interface WebSettingRecord {
  web_setting_id: number;
  company_os_id?: number;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
  web_setting_created_at: string;
  web_setting_updated_at: string;
}

export type WebSetting = WebSettingRecord;

export interface WebSettingListQuery {
  search?: string;
}

export interface WebSettingResponse {
  web_setting_id: number;
  company_os_id?: number;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
  web_setting_created_at: string;
  web_setting_updated_at: string;
}

export interface CreateWebSettingUpsertPayload {
  company_os_id?: number;
  web_setting_name: string;
  web_setting_code: string;
  web_setting_color: string;
  web_setting_logo: string;
  web_setting_favicon: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
}

export type CreateWebSettingRequest = CreateWebSettingUpsertPayload;

export interface UpdateWebSettingUpsertPayload {
  company_os_id?: number;
  web_setting_name?: string;
  web_setting_code?: string;
  web_setting_color?: string;
  web_setting_logo?: string;
  web_setting_favicon?: string;
  web_setting_font_family?: string;
  web_setting_font_size?: string;
  web_setting_font_weight?: string;
  web_setting_login_image?: string;
  web_setting_copyright?: string;
  web_setting_text_color?: string;
}

export type UpdateWebSettingRequest = UpdateWebSettingUpsertPayload;


export type WebSettingListParams = WebSettingListQuery;
