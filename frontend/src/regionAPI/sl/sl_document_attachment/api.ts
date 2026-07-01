import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlDocumentAttachmentFormData, SlDocumentAttachmentRecord } from './types';

export const slDocumentAttachmentAPI = createSetupSellCrudApi<
  SlDocumentAttachmentFormData,
  SlDocumentAttachmentRecord
>('document-attachments', 'document attachments');

export { slDocumentAttachmentAPI as documentAttachmentApi };
