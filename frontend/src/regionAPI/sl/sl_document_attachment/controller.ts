import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useDocumentAttachment } from './queries';
import type { DocumentAttachmentItem, DocumentAttachmentFormData } from './types';

const documentAttachmentFormSchema = z.object({
  document_code: requiredText('กรุณาระบุรหัสเอกสารและชื่อเอกสาร'),
  document_name: requiredText('กรุณาระบุรหัสเอกสารและชื่อเอกสาร'),
});

const INITIAL_FORM: DocumentAttachmentFormData = {
  document_code: '',
  document_name: '',
  id_card_original_buyer: '',
  id_card_original_guarantor: '',
  id_card_copy_buyer: '',
  id_card_copy_guarantor: '',
  house_registration_copy: '',
  credit_sales_contract: '',
  application_form_buyer: '',
  application_form_guarantor: '',
  guarantor_warning_letter: '',
  trade_in_book_copy: '',
  trade_in_chassis_photo: '',
  farmers_handbook: '',
  additional_photo_1: '',
  additional_photo_2: '',
  additional_photo_3: '',
  is_active: true,
};

export const useDocumentAttachmentPage = createSetupEntityPageHook<
  DocumentAttachmentItem,
  DocumentAttachmentFormData
>({
  useEntityHook: useDocumentAttachment,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['document_code', 'document_name'],
  toFormData: (item) => ({ ...item, is_active: item.is_active ?? true }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(documentAttachmentFormSchema, form),
  entityLabel: 'เอกสารแนบ',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
