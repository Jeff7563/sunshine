import { useState, useEffect } from 'react';
import { companySetupApi } from '../services/companySetupApi';

export interface CompanySetupResult {
  companyId: number;
  licenseKey: string;
  companyName: string;
  addressLine: string;
  phoneNumber: string;
  taxId: string;
  email: string;
}

export const useCompanySetup = () => {
  const [data, setData] = useState<CompanySetupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanySetup = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await companySetupApi.getCompanySetup();
      setData(result);
    } catch (err) {
      console.error('Error fetching company setup:', err);
      setError('ไม่สามารถดึงข้อมูลการตั้งค่าบริษัทได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanySetup();
  }, []);

  return { data, loading, error, refetch: fetchCompanySetup };
};