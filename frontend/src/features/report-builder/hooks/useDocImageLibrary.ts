import { useCallback, useEffect, useMemo, useState } from 'react';
import { API_URL, requestJson } from '@/regionAPI/shared';
import { type ApiResponse, unwrapRows } from '@/regionAPI/og/shared';

interface BackendDocImage {
  id: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  ownerType?: string | null;
  ownerId?: string | null;
  createdAt: string;
  contentUrl: string;
}

export interface DocImageLibraryItem {
  id: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  ownerType?: string | null;
  ownerId?: string | null;
  createdAt: string;
  contentUrl: string;
  previewUrl: string;
}

const resolveContentUrl = (contentUrl: string): string => {
  if (!contentUrl) {
    return '';
  }

  if (/^https?:\/\//i.test(contentUrl)) {
    return contentUrl;
  }

  const normalizedPath = contentUrl.startsWith('/') ? contentUrl : `/${contentUrl}`;
  return `${API_URL}${normalizedPath}`;
};

const mapImage = (row: BackendDocImage): DocImageLibraryItem => ({
  id: row.id,
  fileName: row.fileName,
  mimeType: row.mimeType,
  fileSize: row.fileSize,
  ownerType: row.ownerType,
  ownerId: row.ownerId,
  createdAt: row.createdAt,
  contentUrl: row.contentUrl,
  previewUrl: resolveContentUrl(row.contentUrl),
});

interface UseDocImageLibraryOptions {
  ownerType?: string;
  ownerId?: string;
}

const fileToDataUrl = (file: File): Promise<string> => (
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('Failed to read image file'));
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  })
);

export const useDocImageLibrary = ({ ownerType, ownerId }: UseDocImageLibraryOptions = {}) => {
  const [images, setImages] = useState<DocImageLibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const payload = await requestJson<ApiResponse<BackendDocImage[]> | BackendDocImage[]>(
        '/api/doc/images',
        { method: 'GET' },
        'Failed to load image library'
      );
      const rows = unwrapRows(payload);
      setImages(rows.map(mapImage));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load image library';
      setError(message);
      setImages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadImageFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are allowed');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const imageBase64 = await fileToDataUrl(file);
      const normalizedOwnerType = ownerType?.trim() || 'report_builder';
      const normalizedOwnerId = ownerId?.trim() || 'default';

      await requestJson<ApiResponse<BackendDocImage> | BackendDocImage>(
        '/api/doc/images',
        {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            imageBase64,
            ownerType: normalizedOwnerType,
            ownerId: normalizedOwnerId,
          }),
        },
        'Failed to upload image'
      );

      await loadImages();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload image';
      setUploadError(message);
    } finally {
      setUploading(false);
    }
  }, [loadImages, ownerId, ownerType]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  return useMemo(
    () => ({
      images,
      loading,
      error,
      uploading,
      uploadError,
      reload: loadImages,
      uploadImageFile,
    }),
    [images, loading, error, uploading, uploadError, loadImages, uploadImageFile]
  );
};
