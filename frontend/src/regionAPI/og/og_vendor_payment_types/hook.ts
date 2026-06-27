import { useEffect, useState } from 'react';
import { ogVendorPaymentTypesAPI } from './api';
import type { OgVendorPaymentTypesRecord } from './types';

export const useOgVendorPaymentTypes = () => {
  const [data, setData] = useState<OgVendorPaymentTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ogVendorPaymentTypesAPI.list()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};
