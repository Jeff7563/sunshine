export interface GradeItem {
  id: number;
  gradeCode: string;
  gradeName: string;
  vehicleDirection: 'inbound' | 'outbound';
  description?: string;
  isActive?: boolean;
}

export interface GradeFormData {
  gradeCode: string;
  gradeName: string;
  vehicleDirection: 'inbound' | 'outbound';
  description: string;
  isActive: boolean;
}
