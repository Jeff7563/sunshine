import { useLayoutEffect } from 'react';
import { redirectToStatusPage } from '../utils/statusRedirect';

interface ForbiddenRedirectProps {
  from: string;
}

/** redirect ก่อน paint — ลดโอกาสเห็น/แก้หน้าที่ไม่มีสิทธิ์ */
export function ForbiddenRedirect({ from }: ForbiddenRedirectProps) {
  useLayoutEffect(() => {
    redirectToStatusPage(403, from);
  }, [from]);

  return null;
}

export default ForbiddenRedirect;
