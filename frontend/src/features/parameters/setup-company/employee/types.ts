export interface EmployeeResult {
  empId: number;
  joinedDate: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  nickName: string;
  deptId: number;
  branchId: number;
  username: string;
  password: string;
  roleId: number;
  isActive: boolean;
  closedDate: string;
  remark: string;
}

export interface EmployeeFormData {
  joinedDate: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  nickName: string;
  deptId: number | '';
  branchId: number | '';
  username: string;
  password: string;
  roleId: number | '';
  isActive: boolean;
  closedDate: string;
  remark: string;
}