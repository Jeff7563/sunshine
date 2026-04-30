export interface EmployeeResult {
  joined_date: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  nick_name: string;
  dept_id: number;
  branch_id: number;
  username: string;
  password: string;
  role_id: number;
  is_active: boolean;
  closed_date: string;
  remark: string;
}

export interface EmployeeFormData {
  joined_date: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  nick_name: string;
  dept_id: number | '';
  branch_id: number | '';
  username: string;
  password: string;
  role_id: number | '';
  is_active: boolean;
  closed_date: string;
  remark: string;
}