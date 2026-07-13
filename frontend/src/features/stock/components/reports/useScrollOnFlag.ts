import { useEffect, type RefObject } from 'react';

/** เลื่อนจอไปที่ ref เมื่อ flag เป็น true แล้วรีเซ็ต flag กลับ — ใช้หลังกด "ประมวลผล" ในหน้ารายงาน */
export function useScrollOnFlag(
  targetRef: RefObject<HTMLElement | null>,
  shouldScroll: boolean,
  setShouldScroll: (value: boolean) => void,
): void {
  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        targetRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll, targetRef, setShouldScroll]);
}
