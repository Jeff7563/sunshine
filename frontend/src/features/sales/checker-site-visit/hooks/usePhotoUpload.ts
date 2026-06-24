import { useState } from 'react';
import type { UploadedPhoto } from '../types';
import { Alert } from '@/utils/sweetalert';

export function usePhotoUpload() {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

    const validFiles: File[] = [];
    const invalidFiles: File[] = [];

    files.forEach((file) => {
      if (file.size > MAX_SIZE) {
        invalidFiles.push(file);
      } else {
        validFiles.push(file);
      }
    });

    if (invalidFiles.length > 0) {
      const fileNames = invalidFiles.map((f) => f.name).join(', ');
      Alert.warning(
        'ขนาดไฟล์เกินขีดจำกัด',
        `ไฟล์ดังต่อไปนี้มีขนาดเกิน 20MB และจะไม่ถูกอัปโหลด: ${fileNames}`
      );
    }

    if (validFiles.length > 0) {
      const totalSizeMB = validFiles.reduce((sum, f) => sum + f.size, 0) / (1024 * 1024);
      Alert.success(
        'อัปโหลดรูปภาพสำเร็จ',
        `จำนวน ${validFiles.length} ใบ (ขนาดรวม ${totalSizeMB.toFixed(2)} MB)`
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
    e.target.value = '';
  };

  const removePhoto = (id: string) =>
    setPhotos((prev) => prev.filter((p) => p.id !== id));

  const clearPhotos = () => setPhotos([]);

  return { photos, handlePhotoChange, removePhoto, clearPhotos };
}
