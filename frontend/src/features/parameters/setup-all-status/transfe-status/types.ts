export type TransferItemType = "vehicle" | "spare_part" | "freebie";

export interface TransferStatusItem {
  id: number;
  transfer_status_id: number;
  transfer_status_code: string;
  transfer_status_name: string;
  transfer_status_remarks?: string;
  item_type: TransferItemType;
  is_active?: boolean;
  isActive?: boolean;
}

export interface TransferStatusFormData {
  transfer_status_code: string;
  transfer_status_name: string;
  transfer_status_remarks: string;
  item_type: TransferItemType;
  is_active: boolean;
}

export const ITEM_TYPE_OPTIONS: { label: string; value: TransferItemType }[] = [
  { label: "รถ ", value: "vehicle" },
  { label: "อะไหล่ ", value: "spare_part" },
  { label: "ของแถม ", value: "freebie" },
];

export const ITEM_TYPE_LABELS: Record<TransferItemType, string> = {
  vehicle: "รถ",
  spare_part: "อะไหล่",
  freebie: "ของแถม",
};

export const ITEM_TYPE_STYLES: Record<
  TransferItemType,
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
