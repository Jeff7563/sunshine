export interface RptTemplateFolderRecord {
  id: number;
  company_os_id?: number;
  parent_id?: number;
  name: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type RptTemplateFolder = RptTemplateFolderRecord;

export interface RptTemplateRecord {
  id: number;
  company_os_id?: number;
  folder_id?: number;
  name: string;
  description?: string;
  thumbnail_url?: string;
  is_public: boolean;
  page_count: number;
  workspace_schema: any;
  tags: string[];
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export type RptTemplate = RptTemplateRecord;

export interface RptTemplateSummaryRecord {
  id: number;
  company_os_id?: number;
  folder_id?: number;
  name: string;
  description?: string;
  thumbnail_url?: string;
  is_public: boolean;
  page_count: number;
  tags: string[];
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export type RptTemplateSummary = RptTemplateSummaryRecord;

export interface UpsertFolderUpsertPayload {
  name: string;
  parent_id?: number;
}

export type UpsertFolderRequest = UpsertFolderUpsertPayload;

export interface FolderResponse {
  id: number;
  company_os_id?: number;
  parent_id?: number;
  name: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface TemplateSummaryResponse {
  id: number;
  company_os_id?: number;
  folder_id?: number;
  name: string;
  description?: string;
  thumbnail_url?: string;
  is_public: boolean;
  page_count: number;
  tags: string[];
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface TemplateDetailResponse {
  id: number;
  company_os_id?: number;
  folder_id?: number;
  name: string;
  description?: string;
  thumbnail_url?: string;
  is_public: boolean;
  page_count: number;
  workspace_schema: any;
  tags: string[];
  created_by?: string;
  updated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface UpsertTemplateUpsertPayload {
  name: string;
  description?: string;
  folder_id?: number;
  thumbnail_url?: string;
  is_public: boolean;
  workspace_schema: any;
  tags: string[];
}

export type UpsertTemplateRequest = UpsertTemplateUpsertPayload;


export type RptFolderRecord = RptTemplateFolderRecord;
export type RptFolderUpsertPayload = UpsertFolderUpsertPayload;
export interface RptListQuery {
  folderId?: number;
  tag?: string;
}
