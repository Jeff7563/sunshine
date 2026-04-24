import type { EmployeeResult } from '../hooks/useEmployee';

let mockEmployees: EmployeeResult[] = [
  {
    empId: 1,
    joinedDate: '2024-01-15',
    employeeCode: 'EMP001',
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    nickName: 'ชาย',
    deptId: 1,
    branchId: 1,
    username: 'somchai',
    password: '',
    roleId: 2,
    isActive: true,
    closedDate: '',
    remark: '',
  },
];

let nextId = 2;

export const employeeApi = {
  getEmployees: async (): Promise<EmployeeResult[]> => {
    // TODO: Replace with actual API call
    // return apiClient.get('/employees');
    return new Promise((resolve) => setTimeout(() => resolve([...mockEmployees]), 400));
  },

  createEmployee: async (
    payload: Omit<EmployeeResult, 'empId'>
  ): Promise<EmployeeResult> => {
    const newItem: EmployeeResult = { empId: nextId++, ...payload };
    mockEmployees = [...mockEmployees, newItem];
    return new Promise((resolve) => setTimeout(() => resolve(newItem), 400));
  },

  updateEmployee: async (
    id: number,
    payload: Omit<EmployeeResult, 'empId'>
  ): Promise<EmployeeResult> => {
    mockEmployees = mockEmployees.map((e) => (e.empId === id ? { empId: id, ...payload } : e));
    const updated = mockEmployees.find((e) => e.empId === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 400));
  },

  deleteEmployee: async (id: number): Promise<void> => {
    mockEmployees = mockEmployees.filter((e) => e.empId !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 300));
  },
};
