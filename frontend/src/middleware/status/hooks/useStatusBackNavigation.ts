import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * 403/401 — ไม่ย้อนกลับไปหน้าที่ถูกปฏิเสธ (อาจแก้ข้อมูลได้)
 * 503/5xx — ย้อนกลับได้ตามปกติ
 */
export function useStatusBackNavigation(statusCode: number) {
  const navigate = useNavigate();

  return useCallback(() => {
    if (statusCode === 403 || statusCode === 401) {
      navigate('/dashboard', { replace: true });
      return;
    }
    navigate(-1);
  }, [navigate, statusCode]);
}
