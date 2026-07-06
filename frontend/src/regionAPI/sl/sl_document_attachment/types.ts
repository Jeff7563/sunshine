export interface SlDocumentAttachmentFormData {
  document_code: string;
  document_name: string;
  id_card_original_buyer: string;
  id_card_original_guarantor: string;
  id_card_copy_buyer: string;
  id_card_copy_guarantor: string;
  house_registration_copy: string;
  credit_sales_contract: string;
  application_form_buyer: string;
  application_form_guarantor: string;
  guarantor_warning_letter: string;
  trade_in_book_copy: string;
  trade_in_chassis_photo: string;
  farmers_handbook: string;
  additional_photo_1: string;
  additional_photo_2: string;
  additional_photo_3: string;
  is_active?: boolean;
}

export interface SlDocumentAttachmentRecord extends SlDocumentAttachmentFormData {
  id: number;
}

export type DocumentAttachmentFormData = SlDocumentAttachmentFormData;
export type DocumentAttachmentItem = SlDocumentAttachmentRecord;
export type DocumentAttachmentResult = SlDocumentAttachmentRecord;
