export interface ModelItem {
  id: number;
  modelCode: string;
  modelName: string;
  brand: string;
  note?: string;
  isActive?: boolean;
  parentModel?: ModelItem | null;
}

export interface ModelFormData {
  modelCode: string;
  modelName: string;
  brand: string;
  note: string;
  isActive: boolean;
  parentModel?: ModelItem | null;
}
