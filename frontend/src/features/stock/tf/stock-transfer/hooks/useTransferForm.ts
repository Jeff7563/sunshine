import { useState, useCallback } from 'react';
import { Alert } from '@/utils/sweetalert';

/**
 * Hook for managing form state, modals, and common actions in Stock Transfer pages
 */
export const useTransferForm = <T extends object, M extends object>(
  initialForm: T,
  initialModals: M
) => {
  const [formData, setFormData] = useState<T>(initialForm);
  const [modals, setModals] = useState<M>(initialModals);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const setModal = useCallback((key: keyof M, value: boolean) => {
    setModals(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleInputChange = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetForm = useCallback((newForm?: T) => {
    setFormData(newForm || initialForm);
    setEditingId(null);
  }, [initialForm]);

  const confirmReset = useCallback((onConfirm: () => void) => {
    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) {
        resetForm();
        onConfirm();
      }
    });
  }, [resetForm]);

  return {
    formData,
    setFormData,
    modals,
    setModals,
    setModal,
    isFormOpen,
    setIsFormOpen,
    editingId,
    setEditingId,
    handleInputChange,
    resetForm,
    confirmReset
  };
};
