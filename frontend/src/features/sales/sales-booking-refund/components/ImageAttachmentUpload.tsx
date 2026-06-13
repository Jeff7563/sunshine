import React, { useRef } from 'react';
import { TbUpload, TbPhoto, TbX } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

interface ImageBoxProps {
  label: string;
  url?: string;
  onUpload: (dataUrl: string) => void;
  onRemove: () => void;
  disabled?: boolean;
}

const ImageBox: React.FC<ImageBoxProps> = ({ label, url, onUpload, onRemove, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBoxClick = () => {
    if (!url && !disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so the same file can be selected again if removed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="min-h-[32px] flex items-end">
        <BodyText className="text-[11px] font-medium text-gray-500 uppercase tracking-wide leading-snug">
          {label}
        </BodyText>
      </div>
      <div 
        className={`
          relative w-full aspect-square rounded-[1.5rem] border-2 flex flex-col items-center justify-center overflow-hidden transition-all group
          ${url ? 'border-primary-200 bg-white shadow-sm' : 'border-gray-200 bg-white'}
          ${!url && !disabled ? 'hover:bg-primary-50 hover:border-primary-400 hover:shadow-md cursor-pointer' : ''}
          ${disabled ? 'opacity-70 cursor-not-allowed' : ''}
        `}
        onClick={handleBoxClick}
      >
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          disabled={disabled}
        />
        {url ? (
          <>
            <div className="absolute inset-0 bg-primary-50 flex items-center justify-center">
              {url.startsWith('data:image') || url.startsWith('http') ? (
                <img src={url} alt="" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <TbPhoto className="w-12 h-12 text-primary-200" />
              )}
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="absolute top-2 right-2 w-7 h-7 bg-white/90 hover:bg-white text-red-500 rounded-full shadow-sm backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110"
              >
                <TbX size={16} />
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400 group-hover:text-primary-500 transition-colors">
            <div className="w-12 h-12 bg-white rounded-full shadow-sm mb-3 group-hover:shadow-md transition-all group-hover:-translate-y-1 flex items-center justify-center">
              <TbUpload className="w-6 h-6 text-gray-400 group-hover:text-primary-500" />
            </div>
            <span className="text-[11px] font-bold tracking-wide uppercase">อัปโหลด</span>
          </div>
        )}
      </div>
    </div>
  );
};

interface ImageAttachmentUploadProps {
  images: {
    id_card?: string;
    bank_book?: string;
    consent_letter?: string;
    other_1?: string;
    other_2?: string;
  };
  onChange: (images: any) => void;
  disabled?: boolean;
}

export const ImageAttachmentUpload: React.FC<ImageAttachmentUploadProps> = ({ images, onChange, disabled }) => {
  const handleUpload = (key: string, dataUrl: string) => {
    onChange({ ...images, [key]: dataUrl });
  };

  const handleRemove = (key: string) => {
    const newImages = { ...images };
    delete newImages[key as keyof typeof images];
    onChange(newImages);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
      <ImageBox 
        label="1. สำเนาบัตรประชาชน *" 
        url={images.id_card} 
        onUpload={(dataUrl) => handleUpload('id_card', dataUrl)} 
        onRemove={() => handleRemove('id_card')} 
        disabled={disabled}
      />
      <ImageBox 
        label="2. สำเนาหน้าสมุดบัญชีธนาคาร *" 
        url={images.bank_book} 
        onUpload={(dataUrl) => handleUpload('bank_book', dataUrl)} 
        onRemove={() => handleRemove('bank_book')} 
        disabled={disabled}
      />
      <ImageBox 
        label="3. หนังสือยินยอม" 
        url={images.consent_letter} 
        onUpload={(dataUrl) => handleUpload('consent_letter', dataUrl)} 
        onRemove={() => handleRemove('consent_letter')} 
        disabled={disabled}
      />
      <ImageBox 
        label="4. เอกสารอื่นๆ 1" 
        url={images.other_1} 
        onUpload={(dataUrl) => handleUpload('other_1', dataUrl)} 
        onRemove={() => handleRemove('other_1')} 
        disabled={disabled}
      />
      <ImageBox 
        label="5. เอกสารอื่นๆ 2" 
        url={images.other_2} 
        onUpload={(dataUrl) => handleUpload('other_2', dataUrl)} 
        onRemove={() => handleRemove('other_2')} 
        disabled={disabled}
      />
    </div>
  );
};
