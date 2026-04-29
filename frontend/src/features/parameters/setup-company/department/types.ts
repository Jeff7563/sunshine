export interface DepartmentFormData {
  deptName: string;
  orgType: string;
  remark: string;
  isActive: boolean;
}

export interface DepartmentResult {
  deptId: number;
  deptName: string;
  orgType: string;
  remark: string;
  isActive: boolean;
}

export const DEPT_INITIAL_FORM: DepartmentFormData = {
  deptName: '',
  orgType: 'สำนักงานใหญ่',
  remark: '',
  isActive: true,
};

export const ORG_TYPE_OPTIONS = ['สำนักงานใหญ่', 'สาขา'] as const;
