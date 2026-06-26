export interface DocSetDocumentPrefixRecord {
  prefix_id: number;
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active: boolean;
}

export interface DocSetDocumentPrefixPayload {
  group_name: string;
  doc_name: string;
  doc_code: string;
  purpose?: string;
  description?: string;
  is_active?: boolean;
}

export const DOC_PURPOSES = [
  { value: 'booking',          label: 'ใบจอง' },
  { value: 'credit_approval',  label: 'ใบอนุมัติสินเชื่อ' },
  { value: 'quotation',        label: 'ใบเสนอราคา' },
  { value: 'installment',      label: 'ใบผ่อนชำระ' },
  { value: 'deposit_receipt',  label: 'ใบรับเงินมัดจำ' },
  { value: 'refund',           label: 'ใบคืนเงิน' },
  { value: 'sales_order',      label: 'ใบขาย' },
] as const;

export type DocPurpose = typeof DOC_PURPOSES[number]['value'];
