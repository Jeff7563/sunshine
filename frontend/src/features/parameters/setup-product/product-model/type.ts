export interface ModelItem {
  id: number;
  modelCode: string;
  modelName: string;
  brand: string;
  note?: string;
  isActive?: boolean;
}

export interface ModelFormData {
  modelCode: string;
  modelName: string;
  brand: string;
  note: string;
  isActive: boolean;
}
