import type { DepartmentResult } from '../hooks/useDepartment';

let mockDepartments: DepartmentResult[] = [
  {
    deptId: 1,
    deptName: 'ฝ่ายขาย',
    orgType: 'สำนักงานใหญ่',
    remark: '',
    isActive: true,
  },
  {
    deptId: 2,
    deptName: 'ฝ่ายบัญชี',
    orgType: 'สำนักงานใหญ่',
    remark: '',
    isActive: true,
  },
];

let nextId = 3;

export const departmentApi = {
  getDepartments: async (): Promise<DepartmentResult[]> => {
    // TODO: Replace with actual API call
    // return apiClient.get('/departments');
    return new Promise((resolve) => setTimeout(() => resolve([...mockDepartments]), 400));
  },

  createDepartment: async (
    payload: Omit<DepartmentResult, 'deptId'>
  ): Promise<DepartmentResult> => {
    const newItem: DepartmentResult = { deptId: nextId++, ...payload };
    mockDepartments = [...mockDepartments, newItem];
    return new Promise((resolve) => setTimeout(() => resolve(newItem), 400));
  },

  updateDepartment: async (
    id: number,
    payload: Omit<DepartmentResult, 'deptId'>
  ): Promise<DepartmentResult> => {
    mockDepartments = mockDepartments.map((d) => (d.deptId === id ? { deptId: id, ...payload } : d));
    const updated = mockDepartments.find((d) => d.deptId === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 400));
  },

  deleteDepartment: async (id: number): Promise<void> => {
    mockDepartments = mockDepartments.filter((d) => d.deptId !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 300));
  },
};
