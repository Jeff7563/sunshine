import { useState } from 'react';
import type { UploadedPhoto } from '../types';

export function usePhotoUpload() {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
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
