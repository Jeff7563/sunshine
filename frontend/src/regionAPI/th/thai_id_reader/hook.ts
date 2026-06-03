import { useCallback, useState } from 'react';
import { thaiIdReaderRegionApi } from './api';
import type { ThaiIdReaderCardPayload, ThaiIdReaderHealthStatus } from './types';

export const useThaiIdReader = () => {
  const [status, setStatus] = useState<ThaiIdReaderHealthStatus | null>(null);
  const [card, setCard] = useState<ThaiIdReaderCardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await thaiIdReaderRegionApi.checkHealth();
      setStatus(next);
      return next;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ตรวจสถานะ reader service ไม่สำเร็จ';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const readCard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await thaiIdReaderRegionApi.readCard();
      setCard(next);
      return next;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'อ่านข้อมูลบัตรไม่สำเร็จ';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    status,
    card,
    loading,
    error,
    checkHealth,
    readCard,
  };
};
