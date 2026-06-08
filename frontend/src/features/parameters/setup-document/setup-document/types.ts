// Document Management Types for useSetupCrud

export interface DocumentCategory {
  category_id: number;
  category_name: string;
  description?: string;
  is_active: boolean;
}

export interface Document {
  document_id: number;
  category_id: number;
  document_name: string;
  document_code?: string;
  description?: string;
  is_active: boolean;
}

export interface DocumentCategoryFormData {
  category_name: string;
  description: string;
  is_active: boolean;
}

export interface DocumentFormData {
  category_id: string;
  document_name: string;
  document_code: string;
  description: string;
  is_active: boolean;
}
