export type DocumentItemType = "vehicle" | "spare_part" | "freebie";

export interface DocumentStatusItem {
  id: number;
  document_status_id: number;
  document_status_code: string;
  document_status_name: string;
  document_status_remarks?: string;
  item_type: DocumentItemType;
  is_active?: boolean;
  isActive?: boolean;
}

export interface DocumentStatusFormData {
  document_status_code: string;
  document_status_name: string;
  document_status_remarks: string;
  item_type: DocumentItemType;
  is_active: boolean;
}

export const ITEM_TYPE_OPTIONS: { label: string; value: DocumentItemType }[] = [
  { label: "รถ", value: "vehicle" },
  { label: "อะไหล่", value: "spare_part" },
  { label: "ของแถม", value: "freebie" },
];

export const ITEM_TYPE_LABELS: Record<DocumentItemType, string> = {
  vehicle: "รถ",
  spare_part: "อะไหล่",
  freebie: "ของแถม",
};

export const ITEM_TYPE_STYLES: Record<
  DocumentItemType,
  { bg: string; text: string; border: string }
> = {
  vehicle: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    border: "border-blue-200",
  },
  spare_part: {
    bg: "bg-green-50",
    text: "text-green-600",
    border: "border-green-200",
  },
  freebie: {
    bg: "bg-purple-50",
    text: "text-purple-600",
    border: "border-purple-200",
  },
};
