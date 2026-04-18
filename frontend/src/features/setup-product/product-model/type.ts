export interface ModelItem {
  id: number;
  modelCode: string;
  modelName: string;
  brand: string;
  note?: string;
}

export interface ModelFormData {
  modelCode: string;
  modelName: string;
  brand: string;
  note: string;
}
