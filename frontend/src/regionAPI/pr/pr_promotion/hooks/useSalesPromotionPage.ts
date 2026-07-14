import { useMemo } from 'react';
import { usePrPromotion } from '../queries';

export const useSalesPromotionPage = () => {
  const {
    data,
    loading,
    error,
    refetch,
    getPromotion,
    createPromotion,
    updatePromotion,
    deletePromotion,
    restorePromotion,
  } = usePrPromotion();

  const promotionRecords = useMemo(() => data, [data]);

  return {
    promotionRecords,
    loading,
    error,
    refetchPromotions: refetch,
    getPromotion,
    createPromotion,
    updatePromotion,
    deletePromotion,
    restorePromotion,
  } as const;
};
