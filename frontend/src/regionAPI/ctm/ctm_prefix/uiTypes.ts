export interface NamePrefix {
  id: number;
  code: string;
  name: string;
  remark: string | null;
  is_active: boolean;
}

export interface NamePrefixFormData {
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
