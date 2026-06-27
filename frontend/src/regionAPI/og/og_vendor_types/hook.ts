import { useEffect, useState } from 'react';
import { ogVendorTypesAPI } from './api';
import type { OgVendorTypesRecord } from './types';

export const useOgVendorTypes = () => {
  const [data, setData] = useState<OgVendorTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ogVendorTypesAPI.list()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};
