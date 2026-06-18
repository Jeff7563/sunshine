import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setError('อุปกรณ์นี้ไม่รองรับ Geolocation');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLoading(false);
      },
      (err) => {
        setError(`ไม่สามารถดึงตำแหน่งได้: ${err.message}`);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  return { lat, lng, error, loading, fetchGPS };
}
