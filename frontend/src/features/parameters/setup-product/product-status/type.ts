export interface StatusItem {
  id: number;
  statusCode: string;
  statusName: string;
  note?: string;
  isActive?: boolean;
}

export interface StatusFormData {
  statusCode: string;
  statusName: string;
  note: string;
  isActive: boolean;
}
