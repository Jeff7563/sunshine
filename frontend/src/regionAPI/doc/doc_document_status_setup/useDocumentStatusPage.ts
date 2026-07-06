import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { DocumentStatusItem, DocumentStatusFormData } from './types';

const documentStatusFormSchema = z.object({
  document_status_code: requiredText('กรุณาระบุรหัสสถานะเอกสาร'),
  document_status_name: requiredText('กรุณาระบุชื่อสถานะเอกสาร'),
});

const INITIAL_FORM: DocumentStatusFormData = {
  document_status_code: '',
  document_status_name: '',
  document_status_remarks: '',
  item_type: 'vehicle',
  is_active: true,
};

export function useDocumentStatusPage() {
  return useSetupCrud<DocumentStatusItem, DocumentStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['document_status_code', 'document_status_name', 'document_status_remarks', 'item_type'],
    idField: 'document_status_id',
    toFormData: (item) => ({
      document_status_code: item.document_status_code,
      document_status_name: item.document_status_name,
      document_status_remarks: item.document_status_remarks ?? '',
      item_type: item.item_type ?? 'vehicle',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      document_status_id: id,
      document_status_code: form.document_status_code,
      document_status_name: form.document_status_name,
      document_status_remarks: form.document_status_remarks,
      item_type: form.item_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(documentStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะเอกสารนี้หรือไม่?',
    entityLabel: 'สถานะเอกสาร',
  });
}
