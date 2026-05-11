import { useEffect, useState } from 'react';
import { campaignApi } from '../services/campaignApi';
import type { CampaignResult } from '../types';

export const useCampaign = () => {
  const [data, setData] = useState<CampaignResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await campaignApi.getAll();
      setData(result);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
      setError('ไม่สามารถดึงข้อมูลแคมเปญได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  return { data, loading, error, refetch: fetchCampaigns };
};
