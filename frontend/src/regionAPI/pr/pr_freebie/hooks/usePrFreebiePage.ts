import { useMemo } from 'react';
import { usePrFreebie } from '../queries';

export const usePrFreebiePage = () => {
  const {
    data,
    loading,
    error,
    includeInactive,
    refetch,
    createPrFreebie,
    updatePrFreebie,
    deletePrFreebie,
    restorePrFreebie,
  } = usePrFreebie();

  const freebieRecords = useMemo(() => data, [data]);

  return {
    freebieRecords,
    loading,
    error,
    includeInactive,
    refetchFreebies: refetch,
    createPrFreebie,
    updatePrFreebie,
    deletePrFreebie,
    restorePrFreebie,
  } as const;
};
