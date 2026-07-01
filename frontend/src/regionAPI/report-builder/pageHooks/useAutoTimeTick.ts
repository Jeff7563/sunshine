import { useEffect, useState } from 'react';

export const useAutoTimeTick = () => {
  const [autoTimeTick, setAutoTimeTick] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setAutoTimeTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return autoTimeTick;
};
