export interface DepartmentFormData {
  dept_id?: number;
  dept_name: string;
  org_type: string;
  remark: string;
  is_active: boolean;
}

export interface DepartmentResult {
  id?: number | string;
  dept_id: number;
  dept_name: string;
  org_type: string;
  remark: string;
  is_active: boolean;
}

export const DEPT_INITIAL_FORM: DepartmentFormData = {
  dept_name: '',
  org_type: 'สำนักงานใหญ่',
  remark: '',
  is_active: true,
};

export const ORG_TYPE_OPTIONS = ['สำนักงานใหญ่', 'สาขา'] as const;
