import { useRef, useState } from 'react';
import { TbUpload } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

export interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  accept?: string;
  isLoading?: boolean;
  loadingText?: string;
  title?: string;
  subtitle?: string;
}

const FileDropzone = ({
  onFileSelected,
  accept = '.xlsx,.xls,.csv',
  isLoading = false,
  loadingText = 'กำลังอ่านข้อมูลจากไฟล์...',
  title = 'ลากไฟล์มาวางที่นี่',
  subtitle = 'หรือคลิกเพื่อเลือกไฟล์',
}: FileDropzoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      className={`flex-1 flex flex-col items-center justify-center p-10 transition-all ${isDragging ? 'bg-primary-50' : 'bg-white'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <BodyText as="p" className="text-sm font-medium text-slate-500 animate-pulse">
            {loadingText}
          </BodyText>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`w-full max-w-md border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center transition-all cursor-pointer ${
            isDragging
              ? 'border-primary-500 bg-primary-50 scale-105'
              : 'border-slate-300 hover:bg-slate-50 hover:border-primary-300'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept={accept}
            onChange={handleFileSelect}
          />
          <div
            className={`p-5 rounded-2xl mb-6 transition-colors ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-400'}`}
          >
            <TbUpload size={40} />
          </div>
          <BodyText as="h3" className="text-base font-bold text-slate-700 mb-2 text-center">
            {title}
          </BodyText>
          <BodyText as="p" className="text-sm text-slate-500 text-center">
            {subtitle}
          </BodyText>
        </div>
      )}
    </div>
  );
};

export default FileDropzone;
