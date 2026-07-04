import { useState } from 'react';
import type { UploadedPhoto } from '../types';
import { Alert } from '@/utils/alerts/sweetalert';

export function usePhotoUpload() {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);

  const addFiles = (files: File[]) => {
    const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

    const validFiles: File[] = [];
    const invalidFiles: File[] = [];
    const nonImageFiles: File[] = [];

    files.forEach((file) => {
      if (!file.type?.startsWith('image/')) {
        nonImageFiles.push(file);
        return;
      }
      if (file.size > MAX_SIZE) {
        invalidFiles.push(file);
      } else {
        validFiles.push(file);
      }
    });

    if (nonImageFiles.length > 0) {
      const fileNames = nonImageFiles.map((f) => f.name).join(', ');
      Alert.warning(
        'เนเธเธฅเนเนเธกเนเธฃเธญเธเธฃเธฑเธ',
        `เธฃเธญเธเธฃเธฑเธเน€เธเธเธฒเธฐเนเธเธฅเนเธฃเธนเธเธ เธฒเธเน€เธ—เนเธฒเธเธฑเนเธ: ${fileNames}`
      );
    }

    if (invalidFiles.length > 0) {
      const fileNames = invalidFiles.map((f) => f.name).join(', ');
      Alert.warning(
        'เธเธเธฒเธ”เนเธเธฅเนเน€เธเธดเธเธเธตเธ”เธเธณเธเธฑเธ”',
        `เนเธเธฅเนเธ”เธฑเธเธ•เนเธญเนเธเธเธตเนเธกเธตเธเธเธฒเธ”เน€เธเธดเธ 20MB เนเธฅเธฐเธเธฐเนเธกเนเธ–เธนเธเธญเธฑเธเนเธซเธฅเธ”: ${fileNames}`
      );
    }

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) =>
        setPhotos((prev) => [
          ...prev,
          {
            id: `${Date.now()}-${Math.random()}`,
            url: ev.target?.result as string,
            fileName: file.name,
            takenAt: new Date().toISOString(),
          },
        ]);
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files ?? []));
    e.target.value = '';
  };

  const removePhoto = (id: string) =>
    setPhotos((prev) => prev.filter((p) => p.id !== id));

  const clearPhotos = () => setPhotos([]);

  return { photos, addFiles, handlePhotoChange, removePhoto, clearPhotos };
}
