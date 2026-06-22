import { TbUpload } from 'react-icons/tb';
import { FormField } from '@/components';

interface UploadButtonProps {
  label: string;
  accept: string;
  preview: string;
  onFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

const UploadButton = ({ label, accept, preview, onFile, onRemove }: UploadButtonProps) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      <label className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-all text-xs font-semibold text-slate-600 select-none whitespace-nowrap">
        <TbUpload size={14} className="text-slate-400" />
        {label}
        <input type="file" accept={accept} onChange={onFile} className="hidden" />
      </label>
      {preview && (
        <button
          type="button"
          onClick={onRemove}
          className="text-[10px] text-rose-500 hover:text-rose-600 hover:underline font-semibold whitespace-nowrap"
        >
          ลบรูปภาพ
        </button>
      )}
    </div>
    {preview && (
      <div className="p-2 border border-slate-100 bg-slate-50/50 rounded-xl max-w-xs flex items-center justify-center overflow-hidden">
        <img src={preview} alt="preview" className="max-h-16 object-contain rounded" />
      </div>
    )}
  </div>
);

interface MediaTabProps {
  logoPreview: string;
  faviconPreview: string;
  loginImagePreview: string;
  onLogoFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFaviconFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoginImageFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLogoRemove: () => void;
  onFaviconRemove: () => void;
  onLoginImageRemove: () => void;
}

const MediaTab = ({
  logoPreview,
  faviconPreview,
  loginImagePreview,
  onLogoFile,
  onFaviconFile,
  onLoginImageFile,
  onLogoRemove,
  onFaviconRemove,
  onLoginImageRemove,
}: MediaTabProps) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <FormField label="โลโก้บริษัท (ไฟล์ .png, .jpg หรือ .svg)">
        <UploadButton
          label="อัปโหลดโลโก้"
          accept="image/png, image/jpeg, image/svg+xml"
          preview={logoPreview}
          onFile={onLogoFile}
          onRemove={onLogoRemove}
        />
      </FormField>

      <FormField label="ไอคอนเว็บ / Favicon (ไฟล์ .ico หรือ .svg)">
        <UploadButton
          label="อัปโหลด Favicon"
          accept="image/x-icon, image/svg+xml"
          preview={faviconPreview}
          onFile={onFaviconFile}
          onRemove={onFaviconRemove}
        />
      </FormField>

      <FormField label="รูปพื้นหลังหน้าล็อกอิน (ไฟล์ .jpg หรือ .webp)">
        <UploadButton
          label="อัปโหลดรูปพื้นหลัง"
          accept="image/jpeg, image/webp"
          preview={loginImagePreview}
          onFile={onLoginImageFile}
          onRemove={onLoginImageRemove}
        />
      </FormField>
    </div>
  );
};

export default MediaTab;
