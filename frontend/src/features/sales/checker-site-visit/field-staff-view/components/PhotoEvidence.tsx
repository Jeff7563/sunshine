import { useRef, useState } from 'react';
import { TbCamera, TbPhoto, TbTrash } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import type { UploadedPhoto } from '@/regionAPI/sl/pageHooks/checker-site-visit/types';

interface PhotoEvidenceProps {
  photos: UploadedPhoto[];
  onFilesSelected: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  disabled?: boolean;
}

export function PhotoEvidence({ photos, onFilesSelected, onRemovePhoto, disabled }: PhotoEvidenceProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) onFilesSelected(files);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files ?? []);
    if (files.length > 0) onFilesSelected(files);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
        <SectionTitle as="h2" className="text-sm text-gray-800">
          หลักฐานภาพถ่าย
        </SectionTitle>
        <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
          อัปโหลดรูปภาพหลักฐานการลงตรวจพื้นที่
        </BodyText>
      </div>
      
      <div
        className={`p-5 transition-colors ${
          isDragging ? 'bg-primary-50/40' : ''
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          capture="environment"
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        {photos.length === 0 ? (
          <button
            type="button"
            onClick={() => (disabled ? null : fileInputRef.current?.click())}
            className={`w-full flex flex-col items-center justify-center gap-2 p-8 rounded-2xl border-2 border-dashed transition-all active:scale-[0.99]
              ${
                disabled
                  ? 'border-gray-200 bg-gray-50/40 text-gray-400 cursor-not-allowed'
                  : isDragging
                    ? 'border-primary-400 bg-primary-50 hover:border-primary-400 cursor-pointer'
                    : 'border-primary-200 bg-primary-50/40 hover:bg-primary-50 hover:border-primary-400 cursor-pointer'
              }`}
          >
            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
              <TbCamera size={24} className="text-primary-600" />
            </div>
            <div className="text-center">
              <SectionTitle as="p" className="text-sm text-primary-700">
                {isDragging ? 'ปล่อยไฟล์เพื่ออัปโหลด' : 'คลิกเพื่ออัปโหลดรูปภาพ'}
              </SectionTitle>
              <BodyText as="p" className="text-xs text-primary-500 mt-0.5">
                ลากไฟล์มาวางเพื่ออัปโหลดได้ (รองรับ JPG, PNG, HEIC)
              </BodyText>
            </div>
          </button>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group"
                >
                  <img
                    src={photo.url}
                    alt={photo.fileName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 sm:opacity-0 transition-opacity shadow-sm cursor-pointer"
                  >
                    <TbTrash size={12} />
                  </button>
                  
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
                    <p className="text-[8px] text-white truncate font-normal">
                      {photo.fileName}
                    </p>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => (disabled ? null : fileInputRef.current?.click())}
                className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all
                  ${
                    disabled
                      ? 'border-gray-200 text-gray-300 bg-gray-50/50 cursor-not-allowed'
                      : 'border-gray-300 text-gray-400 hover:border-primary-300 hover:text-primary-500 bg-gray-50/50 hover:bg-primary-50/20 cursor-pointer'
                  }`}
              >
                <TbPhoto size={20} />
                <BodyText as="span" className="text-[10px] text-gray-400">
                  เพิ่มรูป
                </BodyText>
              </button>
            </div>

            <div className="pt-1 flex justify-between items-center border-t border-gray-100">
              <BodyText as="p" className="text-xs text-gray-500">
                อัปโหลดแล้ว <span className="font-semibold text-primary-600">{photos.length}</span> รูปภาพ
              </BodyText>
              <BodyText as="p" className="text-[11px] text-gray-400">
                ลากไฟล์มาวางเพื่อเพิ่มรูปได้
              </BodyText>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
