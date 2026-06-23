import { useRef } from 'react';
import { activeButtonStyle, buttonStyle } from '../../pages/builderStyles';

interface ImageLibraryItem {
  id: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  previewUrl: string;
}

interface ImageLibraryModalProps {
  open: boolean;
  imageLibrary: ImageLibraryItem[];
  imageLibraryLoading: boolean;
  imageLibraryError: string | null;
  imageLibraryUploading: boolean;
  imageLibraryUploadError: string | null;
  onClose: () => void;
  onRefresh: () => void;
  onUploadImage: (file: File) => void | Promise<void>;
  onInsertImage: (src: string) => void;
}

const ImageLibraryModal = ({
  open,
  imageLibrary,
  imageLibraryLoading,
  imageLibraryError,
  imageLibraryUploading,
  imageLibraryUploadError,
  onClose,
  onRefresh,
  onUploadImage,
  onInsertImage,
}: ImageLibraryModalProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1300,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 'min(980px, 100%)',
          maxHeight: '85vh',
          overflow: 'hidden',
          background: '#ffffff',
          border: '1px solid #c4ccd8',
          boxShadow: '0 16px 44px rgba(15, 23, 42, 0.24)',
          display: 'grid',
          gridTemplateRows: 'auto 1fr',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid #d4dbe6' }}>
          <strong style={{ fontSize: 14, color: '#1f2a37' }}>เธเธฅเธฑเธเธ เธฒเธ</strong>
          <div style={{ display: 'flex', gap: 6 }}>
            <button style={buttonStyle} onClick={onRefresh}>Refresh</button>
            <button style={activeButtonStyle} onClick={onClose}>Close</button>
          </div>
        </div>

        <div style={{ padding: 12, overflow: 'auto' }}>
          <div style={{ marginBottom: 10, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              style={buttonStyle}
              onClick={() => fileInputRef.current?.click()}
              disabled={imageLibraryUploading}
            >
              {imageLibraryUploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void onUploadImage(file);
                }
                event.currentTarget.value = '';
              }}
            />
          </div>

          {imageLibraryLoading ? <p style={{ margin: 0, fontSize: 13, color: '#526075' }}>เธเธณเธฅเธฑเธเนเธซเธฅเธ”เธฃเธนเธเธเธฒเธ backend...</p> : null}
          {imageLibraryError ? <p style={{ margin: '4px 0 0', fontSize: 13, color: '#8f1e1e' }}>{imageLibraryError}</p> : null}
          {imageLibraryUploadError ? <p style={{ margin: '4px 0 0', fontSize: 13, color: '#8f1e1e' }}>{imageLibraryUploadError}</p> : null}
          {!imageLibraryLoading && !imageLibraryError && imageLibrary.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: '#526075' }}>เธขเธฑเธเนเธกเนเธกเธตเธฃเธนเธเนเธเธเธฅเธฑเธเธ เธฒเธ</p>
          ) : null}

          <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
            {imageLibrary.map((image) => (
              <div key={image.id} style={{ border: '1px solid #c4ccd8', background: '#ffffff', padding: 6 }}>
                <img
                  src={image.previewUrl}
                  alt={image.fileName}
                  loading="lazy"
                  style={{ width: '100%', height: 88, objectFit: 'cover', border: '1px solid #d4dbe6', background: '#f3f6fb' }}
                />
                <div style={{ marginTop: 5, fontSize: 11, color: '#526075', wordBreak: 'break-word' }}>{image.fileName}</div>
                <div style={{ marginTop: 2, fontSize: 10, color: '#708096' }}>{image.mimeType} | {Math.max(0.1, image.fileSize / 1024).toFixed(1)} KB</div>
                <button
                  style={{ ...buttonStyle, width: '100%', marginTop: 6, padding: '5px 6px', fontSize: 11 }}
                  onClick={() => {
                    onInsertImage(image.previewUrl);
                    onClose();
                  }}
                >
                  เนเธ—เธฃเธเธฃเธนเธ
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageLibraryModal;
