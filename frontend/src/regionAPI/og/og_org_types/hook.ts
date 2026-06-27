import { useEffect, useState } from 'react';
import { ogOrgTypesAPI } from './api';
import type { OgOrgTypesRecord } from './types';

export const useOgOrgTypes = () => {
  const [data, setData] = useState<OgOrgTypesRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    ogOrgTypesAPI.list()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};
