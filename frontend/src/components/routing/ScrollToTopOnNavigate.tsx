import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** เลื่อนหน้าขึ้นบนสุดทุกครั้งที่เปลี่ยน route */
export default function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}
