export interface CustomerGroup {
  id: number;
  groupCode: string;
  groupName: string;
  discount: number;
}

export interface CustomerGroupFormData {
  groupCode: string;
  groupName: string;
  discount: number;
}