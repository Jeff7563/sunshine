import React, { useRef } from 'react';
import { TbPhoto, TbEye, TbUpload, TbX, TbPaperclip } from 'react-icons/tb';

interface PhotoUploadFieldProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  required?: boolean;
  readOnly?: boolean;
}

const PhotoUploadField = ({
  label,
  value,
  onChange,
  required,
  readOnly
}: PhotoUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePreview = () => {
    if (!value) return;
    const w = window.open();
    if (w) {
      w.document.write(
        `<img src="${value}" style="max-width:100%;height:auto;" />`,
      );
    }
  };

  return (
    <div className="space-y-1.5 border border-gray-200 rounded-lg p-4 bg-gray-50/50">
      <label className="block text-sm font-semibold text-gray-700 leading-tight">
        {label} {required && <span className="text-red-500">*จำเป็น</span>}
      </label>
      <div className="flex items-center gap-2 mt-2">
        <div
          className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
            value
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-gray-200 bg-gray-50 text-gray-400"
          }`}
        >
          <TbPhoto className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {value ? "อัพโหลดแล้ว" : "ยังไม่มีไฟล์"}
          </span>
        </div>

        {value && (
          <button
            type="button"
            onClick={handlePreview}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="ดูรูป"
          >
            <TbEye className="w-4 h-4" />
          </button>
        )}

        {!readOnly && (
          <>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orange-500 text-white text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
              title="เลือกไฟล์"
            >
              <TbUpload className="w-3.5 h-3.5" />
              อัปโหลด
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                title="ลบ"
              >
                <TbX className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

export const AttachmentsTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  const handleUpload = (key: string, val: string) => {
    const updated = { ...(formData.attachments || {}), [key]: val };
    setField('attachments', updated);
  };

  const getVal = (key: string) => formData.attachments?.[key] || '';

  return (
    <div className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <TbPaperclip className="text-orange-500" size={24} />
            รายการเอกสารประกอบการพิจารณา
          </h3>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-4">
            <PhotoUploadField
              label="รูปบัตรประชาชน(ซื้อ+ค้ำ) บัตรจริง"
              value={getVal('id_card_original_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('id_card_original_all', v)}
            />
            <PhotoUploadField
              label="สำเนาบัตร(ซื้อ+ค้ำ)"
              value={getVal('id_card_copy_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('id_card_copy_all', v)}
            />
            <PhotoUploadField
              label="สำเนาทะเบียนบ้าน"
              value={getVal('house_registration_copy')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('house_registration_copy', v)}
            />
            <PhotoUploadField
              label="หน้าสัญญาขายเชื่อ"
              value={getVal('credit_sales_contract')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('credit_sales_contract', v)}
            />
            <PhotoUploadField
              label="ใบคำขอ(มีลายเซ็นลูกค้า) ซื้อ+ค้ำ"
              value={getVal('application_form_all')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('application_form_all', v)}
            />
            <PhotoUploadField
              label="หนังสือเตือนค้ำ"
              value={getVal('guarantor_warning_letter')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('guarantor_warning_letter', v)}
            />
            <PhotoUploadField
              label="รถเทิร์น สำเนาเล่ม+เลขขูด"
              value={getVal('trade_in_car_docs')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('trade_in_car_docs', v)}
            />
            <PhotoUploadField
              label="สมุดเกษตรกร"
              value={getVal('farmers_handbook')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('farmers_handbook', v)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
            <PhotoUploadField
              label="รูปเพิ่มเติม 1"
              value={getVal('additional_photo_1')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_1', v)}
            />
            <PhotoUploadField
              label="รูปเพิ่มเติม 2"
              value={getVal('additional_photo_2')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_2', v)}
            />
            <PhotoUploadField
              label="รูปเพิ่มเติม 3"
              value={getVal('additional_photo_3')}
              readOnly={readOnly}
              onChange={(v) => handleUpload('additional_photo_3', v)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
