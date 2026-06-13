import { useRef, useState, useEffect } from 'react';
import { FaCloudArrowUp, FaImage, FaTrash } from 'react-icons/fa6';

interface ImageUploadProps {
  label: string;
  value?: File;
  previewUrl?: string;
  onChange: (file: File | undefined, previewUrl?: string) => void;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
}

const ImageUpload = ({
  label,
  value,
  previewUrl,
  onChange,
  accept = 'image/*',
  maxSizeMB = 5,
  className = ''
}: ImageUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Clean up preview URL when component unmounts or previewUrl changes
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateFile = (file: File): boolean => {
    // Check file size
    const maxSize = maxSizeMB * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`ขนาดไฟล์ต้องไม่เกิน ${maxSizeMB}MB`);
      return false;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setError('กรุณาอัพโหลดไฟล์รูปภาพเท่านั้น');
      return false;
    }

    setError('');
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (validateFile(file)) {
      const newPreviewUrl = URL.createObjectURL(file);
      onChange(file, newPreviewUrl);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (validateFile(file)) {
      const newPreviewUrl = URL.createObjectURL(file);
      onChange(file, newPreviewUrl);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemove = () => {
    onChange(undefined);
    setError('');
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="text-sm font-semibold text-gray-600">{label}</label>

      {!value && !previewUrl ? (
        // Upload area
        <div
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all
            ${isDragging
              ? 'border-primary-500 bg-primary-500/20'
              : 'border-gray-300 hover:border-primary-500 hover:bg-gray-50'
            }`}
        >
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary-500/10 mb-4">
            <FaCloudArrowUp className="text-primary-500 w-8 h-8" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-700 mb-1">
              คลิกเพื่ออัพโหลด หรือลากไฟล์มาวางที่นี่
            </p>
            <p className="text-xs text-gray-500">
              รองรับไฟล์รูปภาพ (สูงสุด {maxSizeMB}MB)
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        // Preview area
        <div className="relative group">
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-48 object-cover"
              />
            )}
          </div>
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
            title="ลบรูปภาพ"
          >
            <FaTrash className="w-4 h-4" />
          </button>
          <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
            <FaImage className="text-primary-500 w-4 h-4" />
            <span className="truncate max-w-xs">
              {value?.name || 'รูปภาพ'}
            </span>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <span className="text-red-500"></span>
          {error}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
