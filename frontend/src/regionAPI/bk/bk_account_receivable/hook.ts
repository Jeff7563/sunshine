import { useState } from 'react';
import type { ARSetupFormData } from '@/utils/validation';
import { bkAccountReceivableAPI } from './api';
import type { BkAccountReceivableRecord } from './types';

export const useBkAccountReceivable = () => {
  const [data] = useState<BkAccountReceivableRecord[]>([]);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  const createAR = async (form: ARSetupFormData) => {
    await bkAccountReceivableAPI.create(form);
  };

  const updateAR = async (id: number, form: ARSetupFormData) => {
    await bkAccountReceivableAPI.update(id, form);
  };

  const deleteAR = async (id: number) => {
    await bkAccountReceivableAPI.delete(id);
  };

  return {
    data,
    loading,
    error,
    createAR,
    updateAR,
    deleteAR,
  };
};

export { useBkAccountReceivable as useAccountReceivableSetup };
