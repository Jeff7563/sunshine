import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slDocumentAttachmentAPI } from './api';
import type { SlDocumentAttachmentFormData, SlDocumentAttachmentRecord } from './types';

export const useSlDocumentAttachment = createCrudEntityHook<
  SlDocumentAttachmentFormData,
  SlDocumentAttachmentRecord
>(slDocumentAttachmentAPI, 'ไม่สามารถดึงข้อมูลเอกสารแนบได้');

export { useSlDocumentAttachment as useDocumentAttachment };
