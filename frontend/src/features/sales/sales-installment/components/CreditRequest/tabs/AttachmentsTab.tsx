import { SectionTitle } from '@/components';

import { TbPaperclip } from 'react-icons/tb';
import { SmartImageUploader } from '../../../../../../components/forms';

export const AttachmentsTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  const handleUpload = (key: string, val: string) => {
    const updated = { ...formData.attachments, [key]: val };
    setField('attachments', updated);
  };

  const getVal = (key: string) => formData.attachments?.[key] || '';

  return (
    <div className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <SectionTitle as="h3" className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <TbPaperclip className="text-primary-500" size={24} />
            รายการเอกสารประกอบการพิจารณา
          </SectionTitle>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-4">
            <SmartImageUploader
              label="รูปบัตรประชาชน(ซื้อ+ค้ำ) บัตรจริง"
              value={getVal('id_card_original_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('id_card_original_all', v)}
              enableSmartCrop={true}
              showGuidelineModal={true}
            />
            <SmartImageUploader
              label="สำเนาบัตร(ซื้อ+ค้ำ)"
              value={getVal('id_card_copy_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('id_card_copy_all', v)}
              enableSmartCrop={true}
              showGuidelineModal={true}
            />
            <SmartImageUploader
              label="สำเนาทะเบียนบ้าน"
              value={getVal('house_registration_copy')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('house_registration_copy', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="หน้าสัญญาขายเชื่อ"
              value={getVal('credit_sales_contract')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('credit_sales_contract', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="ใบคำขอ(มีลายเซ็นลูกค้า) ซื้อ+ค้ำ"
              value={getVal('application_form_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('application_form_all', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="หนังสือเตือนค้ำ"
              value={getVal('guarantor_warning_letter')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('guarantor_warning_letter', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="รถเทิร์น สำเนาเล่ม+เลขขูด"
              value={getVal('trade_in_car_docs')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('trade_in_car_docs', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="สมุดเกษตรกร"
              value={getVal('farmers_handbook')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('farmers_handbook', v)}
              enableSmartCrop={false}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
            <SmartImageUploader
              label="รูปเพิ่มเติม 1"
              value={getVal('additional_photo_1')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_1', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="รูปเพิ่มเติม 2"
              value={getVal('additional_photo_2')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_2', v)}
              enableSmartCrop={false}
            />
            <SmartImageUploader
              label="รูปเพิ่มเติม 3"
              value={getVal('additional_photo_3')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_3', v)}
              enableSmartCrop={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
